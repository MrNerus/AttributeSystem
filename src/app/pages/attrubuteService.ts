import { inject, Injectable } from '@angular/core';
import { APP_CONSTANTS } from '../configs/config';
import { catchError, map, Observable, of, switchMap, throwError } from 'rxjs';
import { ApiResponse, handleApiResponseNonBlocking, StatusEnum } from '../interfaces/apiResponse';
import { AttributeProperty, AttributeTag, AttributeValue } from '../interfaces/attributeInterface';
import { HttpClient, HttpParams } from '@angular/common/http';
import { AttributeMockData } from './attributeMockData';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class AttrubuteService {
  private http =  inject(HttpClient);


  getAttributeTags(): Observable<AttributeTag[]> {
    if (APP_CONSTANTS.IS_BACKEND_AVAILABLE) {
      let response = this.http.get<ApiResponse<AttributeTag[]>>(
        `${APP_CONSTANTS.API_URL}/api/attributeTag`
      )
      
      return response.pipe(
        map(response => {
          if (response.status === StatusEnum.ERROR || response.status === 0) {
            throw new Error(response.message || 'Error while fetching Attribute Tags');
          }
          return response.data;
        }),
        catchError(error => {
          console.error('Error getting attribute tags:', error);
          const errorMessage = error.message || 
                              error.error?.message || 
                              'Failed to load attribute tags';
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: errorMessage,
          });
          return throwError(() => new Error(errorMessage));
        })
      );
    } else {
      return this.getStaticAttributeTags();
    }
  }

  
  private getStaticAttributeTags(): Observable<AttributeTag[]> {
    
    return of(AttributeMockData.attributeTagMockData);
  }

  getAttributeTag(attributeTagId: string): Observable<AttributeTag> {
    if (APP_CONSTANTS.IS_BACKEND_AVAILABLE) {
      let response = this.http.get<ApiResponse<AttributeTag>>(
        `${APP_CONSTANTS.API_URL}/api/attributeTag/${attributeTagId}`
      )
      
      return response.pipe(
        map(response => {
          if (response.status === StatusEnum.ERROR || response.status === 0) {
            throw new Error(response.message || 'Error while fetching Attribute Tag');
          }
          return response.data;
        }),
        catchError(error => {
          console.error('Error getting attribute tag:', error);
          const errorMessage = error.message || 
                              error.error?.message || 
                              'Failed to load attribute tag';
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: errorMessage,
          });
          return throwError(() => new Error(errorMessage));
        })
      );
    } else {
      return this.getStaticAttributeTag(attributeTagId);
    }
  }

  private getStaticAttributeTag(attributeTagId: string): Observable<AttributeTag> {
    return of(AttributeMockData.attributeTagMockData.find(x => x.attributeTagId === attributeTagId)!);
  }

  getAttributeValues(attributeId: string): Observable<AttributeValue[]> {
    if (APP_CONSTANTS.IS_BACKEND_AVAILABLE) {
      return this.http.get<ApiResponse<AttributeValue[]>>(
        `${APP_CONSTANTS.API_URL}/api/attributeValue`
      ).pipe(
        map(response => {
          if (response.status === StatusEnum.ERROR || response.status === 0) {
            throw new Error(response.message || 'API returned error');
          }
          return response.data;
        }),
        catchError(error => {
          console.error('Error getting attribute values:', error);
          const errorMessage = error.message || 
                              error.error?.message || 
                              'Failed to load attribute values';
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: errorMessage,
          });
          return throwError(() => new Error(errorMessage));
        })
      );
    } else {
      return this.getStaticAttributeValues(attributeId);
    }
  }

  private getStaticAttributeValues(attributeId: string): Observable<AttributeValue[]> {
    
    return of(AttributeMockData.attributeValueMockData.filter(x => x.attributeId === attributeId));
  }

  getAttributeNames(attributeTagId: string): Observable<AttributeProperty[]> {
    if (APP_CONSTANTS.IS_BACKEND_AVAILABLE) {
      let response = this.http.get<ApiResponse<AttributeProperty[]>>(
        `${APP_CONSTANTS.API_URL}/api/attributeName`
      )
      
      return response.pipe(
        map(response => {
          if (response.status === StatusEnum.ERROR || response.status === 0) {
            throw new Error(response.message || 'Error while fetching Attribute Names');
          }
          return response.data;
        }),
        catchError(error => {
          console.error('Error getting attribute names:', error);
          const errorMessage = error.message || 
                              error.error?.message || 
                              'Failed to load attribute names';
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: errorMessage,
          });
          return throwError(() => new Error(errorMessage));
        })
      );
    } else {
      return this.getStaticAttributeNames(attributeTagId);
    }
  }

  private getStaticAttributeNames(attributeTagId: string): Observable<AttributeProperty[]> {
    
    return of(AttributeMockData.attributeMockData.filter(x => x.attributeTagId === attributeTagId));
  }

  getAttributeName(attributeId: string): Observable<AttributeProperty> {
    if (APP_CONSTANTS.IS_BACKEND_AVAILABLE) {
      let response = this.http.get<ApiResponse<AttributeProperty>>(
        `${APP_CONSTANTS.API_URL}/api/attributeName/${attributeId}`
      )
      
      return response.pipe(
        map(response => {
          if (response.status === StatusEnum.ERROR || response.status === 0) {
            throw new Error(response.message || 'Error while fetching Attribute Name');
          }
          return response.data;
        }),
        catchError(error => {
          console.error('Error getting attribute name:', error);
          const errorMessage = error.message || 
                              error.error?.message || 
                              'Failed to load attribute name';
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: errorMessage,
          });
          return throwError(() => new Error(errorMessage));
        })
      );
    } else {
      return this.getStaticAttributeName(attributeId);
    }
  }

  private getStaticAttributeName(attributeId: string): Observable<AttributeProperty> {
    
    return of(AttributeMockData.attributeMockData.find(x => x.attributeId === attributeId)!);
  }

  saveAttributeTag(payload: AttributeTag): Observable<AttributeTag> {
    if (APP_CONSTANTS.IS_BACKEND_AVAILABLE) {
      return this.http.post<ApiResponse<AttributeTag>>(
        `${APP_CONSTANTS.API_URL}/api/attributeTag`,
        payload
      ).pipe(
        switchMap(response => handleApiResponseNonBlocking(response)),
        catchError(error => {
          console.error('Error saving attribute tag:', error);
          return throwError(() => error);
        })
      );
    } else {
      Swal.fire({
        title: 'Backend is not available',
        text: 'So assume it is saved.',
        icon: 'success'
      });
      return of(payload);
    }
  }

  saveAttributeValue(payload: AttributeValue): Observable<AttributeValue> {
    if (APP_CONSTANTS.IS_BACKEND_AVAILABLE) {
      return this.http.post<ApiResponse<AttributeValue>>(
        `${APP_CONSTANTS.API_URL}/api/attributeValue`,
        payload
      ).pipe(
        switchMap(response => handleApiResponseNonBlocking(response)),
        catchError(error => {
          console.error('Error saving attribute value:', error);
          return throwError(() => error);
        })
      );
    } else {
      Swal.fire({
        title: 'Backend is not available',
        text: 'So assume it is saved.',
        icon: 'success'
      });
      return of(payload);
    }
  }

  deleteAttributeValue(attributeValueId: string): Observable<void> {
    if (APP_CONSTANTS.IS_BACKEND_AVAILABLE) {
      return this.http.delete<ApiResponse<void>>(
        `${APP_CONSTANTS.API_URL}/api/attributeValue/${attributeValueId}`
      ).pipe(
        switchMap(response => handleApiResponseNonBlocking(response)),
        catchError(error => {
          console.error('Error deleting attribute value:', error);
          return throwError(() => error);
        })
      )
    } else {
      Swal.fire({
        title: 'Backend is not available',
        text: 'So assume it is deleted.',
        icon: 'success'
      });
      return of(undefined);
    }
  }

    saveAttributeName(payload: AttributeProperty): Observable<AttributeProperty> {
    if (APP_CONSTANTS.IS_BACKEND_AVAILABLE) {
      return this.http.post<ApiResponse<AttributeProperty>>(
        `${APP_CONSTANTS.API_URL}/api/attributeName`,
        payload
      ).pipe(
        switchMap(response => handleApiResponseNonBlocking(response)),
        catchError(error => {
          console.error('Error saving attribute NAME:', error);
          return throwError(() => error);
        })
      );
    } else {
      Swal.fire({
        title: 'Backend is not available',
        text: 'So assume it is saved.',
        icon: 'success'
      });
      return of(payload);
    }
  }

  deleteAttributeName(attributeNameId: string): Observable<void> {
    if (APP_CONSTANTS.IS_BACKEND_AVAILABLE) {
      return this.http.delete<ApiResponse<void>>(
        `${APP_CONSTANTS.API_URL}/api/attributeName/${attributeNameId}`
      ).pipe(
        switchMap(response => handleApiResponseNonBlocking(response)),
        catchError(error => {
          console.error('Error deleting attribute name:', error);
          return throwError(() => error);
        })
      );
    } else {
      Swal.fire({
        title: 'Backend is not available',
        text: 'So assume it is deleted.',
        icon: 'success'
      });
      return of(undefined);
    }
  }
}
