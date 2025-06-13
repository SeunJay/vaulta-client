import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

interface IAuthSlice {
  business_name: string;
  website: string;
}
