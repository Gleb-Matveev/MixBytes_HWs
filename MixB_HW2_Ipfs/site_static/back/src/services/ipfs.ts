import axios from 'axios';
import { ethers, Contract, getBytes } from 'ethers';
import { CID } from 'multiformats/cid';

export class IPFSService {
  private ipfsNodeUrl = 'http://localhost:5001';
  private provider: ethers.JsonRpcProvider = new ethers.JsonRpcProvider();
  private contract: Contract = new Contract(
    "0x0000000000000000000000000000000000000000",
    [],
    this.provider
  );
  private signer: any;

  async init() {
    const ethers = require('ethers');
    this.provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
    this.signer = await this.provider.getSigner(0);

    const contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
    const abi = [
      'function getIpfsHash() view returns (bytes)',
      'function saveIpfsHash(bytes input)',
    ];

    this.contract = new Contract(contractAddress, abi, this.signer);
  }

  async getImageFromContractAndIPFS(): Promise<string> {
    try {
      const cid = await this.getCIDFromContract();
      
      console.log('Fetching image with CID:', cid);
      const response = await axios.get(`${this.ipfsNodeUrl}/cat/${cid}`, {
        responseType: "arraybuffer"
      });
      
      const blob = new Blob([response.data], { type: "image/*" });
      return URL.createObjectURL(blob);
    } catch (error) {
      console.error('Ошибка:', error);
      return '/default-image.jpg';
    }
  }

  private fileToFormData(file: File): FormData {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return formData;
  }
  
  async uploadImageToIPFS(file: File): Promise<void> {
    try {
      const formData = this.fileToFormData(file);
      
      const response = await axios.post(
        `${this.ipfsNodeUrl}/add`,
        formData,
        {
          headers: { 
            'Content-Type': 'multipart/form-data' 
          },
        }
      );

      const cid = response.data.cid;

      const bytes = CID.parse(cid).bytes;
      const tx = await this.contract.saveIpfsHash(bytes);
      
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }
  
  private async getCIDFromContract(): Promise<string> {
    const cidContract = await this.contract.getIpfsHash();
    const cidBytes = getBytes(cidContract);
    const cid = CID.decode(cidBytes).toString();
    return cid;
  }
}