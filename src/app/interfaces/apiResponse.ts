import { catchError, from, Observable, of, throwError } from "rxjs";
import Swal, { SweetAlertIcon } from "sweetalert2";

export enum StatusEnum {
    SUCCESS = 0,
    INFO = 1,
    WARNING = 2,
    ERROR = 3
}

export interface ApiResponse<T> {
    message: string;
    status: StatusEnum | number;
    data: T;
}

export function handleApiResponseNonBlocking<T>(response: ApiResponse<T>): Observable<T> {
  if (response.status === StatusEnum.ERROR || response.status === 0) {
    const errorMessage = response.message || 'Something went wrong.';
    console.error(`API Error: ${errorMessage}`, response);
    
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: errorMessage,
    });
    
    return throwError(() => new Error(errorMessage));
  }
  
  let icon: SweetAlertIcon = 'success';
  let title: string = 'Success';
  
  if (response.status === StatusEnum.INFO) {
    icon = 'info';
    title = 'Info';
  } else if (response.status === StatusEnum.WARNING) {
    icon = 'warning';
    title = 'Warning';
  }
  
  Swal.fire({
    icon: icon,
    title: title,
    text: response.message,
  });
  
  return of(response.data);
}

export function handleApiResponseBlocking<T>(response: ApiResponse<T>): Observable<T> {
  if (response.status === StatusEnum.ERROR || response.status === 0) {
    const errorMessage = response.message || 'Something went wrong.';
    console.error(`API Error: ${errorMessage}`, response);
    
    return from(
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
      }).then(() => {
        throw new Error(errorMessage);
      })
    ).pipe(
      catchError(err => throwError(() => err))
    );
  }
  
  let icon: SweetAlertIcon = 'success';
  let title: string = 'Success';
  
  if (response.status === StatusEnum.INFO) {
    icon = 'info';
    title = 'Info';
  } else if (response.status === StatusEnum.WARNING) {
    icon = 'warning';
    title = 'Warning';
  }
  
  return from(
    Swal.fire({
      icon: icon,
      title: title,
      text: response.message,
    }).then(() => response.data)
  );
}