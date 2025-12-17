import express from "express";
import cors from "cors";
import multer from "multer";
import { createHeliaHTTP } from "@helia/http";
import { unixfs } from "@helia/unixfs";

const helia = await createHeliaHTTP();
const fsUnix = unixfs(helia);

const app = express();
app.use(cors());

const upload = multer({ storage: multer.memoryStorage() });

app.post("/add", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).send("File is required");
    }
    const cid = await fsUnix.addBytes(file.buffer, { path: file.originalname });

    res.json({ cid: cid.toString() });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error saving file");
  }
});

app.get("/cat/:cid", async (req, res) => {
  try {
    const cid = req.params.cid;
    res.setHeader("Content-Type", "application/octet-stream");
    for await (const chunk of fsUnix.cat(cid)) {
      res.write(chunk);
    }
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching file");
  }
});

const PORT = 5001;
app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
