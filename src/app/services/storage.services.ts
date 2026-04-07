import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root',
})
export class StorageServices {

  setItem(key:any,item:any){
    localStorage.setItem(key,item)
  }

  removeItem(key:any){
    localStorage.removeItem(key)
  }

  getItem(key:any){
    return localStorage.getItem(key)
  }

  removeAllItem(){
    localStorage.clear();
  }

  getUserRole(): string | null {
  //   const token = this.getItem('authToken');
  // if (!token) return null;

  // const decoded: any = jwtDecode(token);
  // return decoded.role;
  const raw = this.getItem('authToken');
  if (!raw) return null;
  const token = raw.replace(/^Bearer\s+/i, '');
  try {
    const decoded: any = jwtDecode(token);
    return decoded.role;
  } catch {
    return null;
  }
}

  getUserId(): number | null {
    const raw = this.getItem('userId');
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  getUserEmail(): string | null {
  return localStorage.getItem('email'); // set this during login
}
  
}
