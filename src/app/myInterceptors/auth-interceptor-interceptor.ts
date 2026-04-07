import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { StorageServices } from '../services/storage.services';

/** Only skip JWT for public auth endpoints — not /donor/register or /hospital/register. */
function isPublicAuthUrl(url: string): boolean {
  const u = url.toLowerCase();
  return (
    u.includes('/auth/login') ||
    u.includes('/auth/register') ||
    u.includes('/auth/forget')
  );
}

export const authInterceptorInterceptor: HttpInterceptorFn = (req, next) => {
  const myStorage = inject(StorageServices);

  if (isPublicAuthUrl(req.url)) {
    return next(req);
  }

  const myAuthToken = myStorage.getItem('authToken');
  if (myAuthToken) {
    const myCloneReq = req.clone({
      setHeaders: {
        Authorization: myAuthToken,
      },
    });
    return next(myCloneReq);
  }

  return next(req);
};
