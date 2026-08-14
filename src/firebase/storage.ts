import {
  ref,
  uploadBytes,
  uploadString,
  getDownloadURL,
  deleteObject
} from "firebase/storage";
import { storage } from "./config.js";

export { storage, ref, uploadBytes, uploadString, getDownloadURL, deleteObject };

