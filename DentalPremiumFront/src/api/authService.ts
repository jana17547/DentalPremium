// authService.ts
import apiClient from "./apiClient";
import {RegisterDto} from "../models/RegisterDto"
import { LoginDto } from "../models/LoginDto";

// import { RegisterDto, LoginDto } from '../models/...';

export const registerUser = (data : RegisterDto ) =>
  apiClient.post("/Auth/register", data);

export const loginUser = (data : LoginDto ) =>
  apiClient.post("/Auth/login", data);
