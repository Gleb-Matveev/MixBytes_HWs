import { Injectable, OnModuleInit } from '@nestjs/common';
import { ethers, Contract } from 'ethers';
import axios from 'axios';
import { fileTypeFromBuffer } from 'file-type';
import { CID } from 'multiformats';

@Injectable()
export class PictureService implements OnModuleInit {
  private provider: ethers.JsonRpcProvider;
  private contract: Contract;
  private signer: any;

  async onModuleInit() {
    const ethers = require('ethers');
    this.provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
    this.signer = await this.provider.getSigner();

    const contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
    const abi = [
      'function getIpfsHash() view returns (bytes)',
      'function saveIpfsHash(bytes input)',
    ];

    this.contract = new Contract(contractAddress, abi, this.signer);
  }

  /* Outdated due to hash saving format
  async saveString(input: string) {
    try {
      const response = await axios.post('http://localhost:5001/add', {
        fileName: 'example.txt',
        content: input,
      });
      console.log('Response:', response.data);

      const tx = await this.contract.saveIpfsHash(response.data.cid);
      await tx.wait();
    } catch (error) {
      console.error('Error uploading text:', error);
      return;
    }
  }

  async getString(): Promise<string> {
    const cid = await this.contract.getIpfsHash();
    try {
      const response = await axios.get(`http://localhost:5001/cat/${cid}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching text from IPFS:', error);
      return 'Error fetching text from IPFS';
    }
  }*/

  async saveFile(file: Express.Multer.File) {
    try {
      const response = await axios.post(
        'http://localhost:5001/add',
        this.bufferToFormData(file),
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );

      const cid = response.data.cid;

      const bytes = CID.parse(cid).bytes;
      const tx = await this.contract.saveIpfsHash(bytes);
      await tx.wait();
    } catch (error) {
      console.error('Error uploading file:', error);
      return;
    }
  }

  async getFile(): Promise<Buffer> {
    const cidContract = await this.contract.getIpfsHash();
    const cidBytes = Uint8Array.from(Buffer.from(cidContract.slice(2), 'hex'));
    const cid = CID.decode(cidBytes).toString();

    try {
      const res = await axios.get(`http://localhost:5001/cat/${cid}`, {
        responseType: 'arraybuffer',
      });

      return Buffer.from(res.data);
    } catch (error) {    
        throw new Error('Unable to read file: ' + error.message);
    }
  }

  async getImageForTemplate() {
    let fileBuffer; 
    try { 
        fileBuffer = await this.getFile();
    } catch (e) {
        console.error('Error getting file buffer:', e);
        return {};
    }

    if (!fileBuffer || fileBuffer.length === 0) {
      return {};
    }

    let mime = 'application/octet-stream';
    try {
      const ft = await fileTypeFromBuffer(fileBuffer);
      if (ft && ft.mime) mime = ft.mime;
    } catch (e) {
        console.error('Error detecting file type:', e);
        return {};
    }

    return `data:${mime};base64,${fileBuffer.toString('base64')}`;
  }

  private bufferToFormData(file: Express.Multer.File) {
    const formData = new FormData();
    formData.append('file', new Blob([new Uint8Array(file.buffer)]), file.originalname);
    return formData;
  }
}

