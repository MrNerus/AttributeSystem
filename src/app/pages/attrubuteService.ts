import { inject, Injectable } from '@angular/core';
import { APP_CONSTANTS } from '../configs/config';
import { map, Observable, of } from 'rxjs';
import { ApiResponse, PaginatedData } from '../interfaces/apiResponse';
import { PageData, PageRequest } from '../interfaces/pageRequest';
import { AttributeTag } from '../interfaces/attributeInterface';
import { HttpClient, HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AttrubuteService {
  private http =  inject(HttpClient);

  private AttributeTagMockData: AttributeTag[] = [
    {
      attributeTagId: 'AT1',
      attributeType: 'document',
      applyTo: 'si',
      tagName: 'Local Sales'
    },
    {
      attributeTagId: 'AT2',
      attributeType: 'document',
      applyTo: 'pi',
      tagName: 'Import From India'
    },
    {
      attributeTagId: 'AT3',
      attributeType: 'document',
      applyTo: 'pi',
      tagName: 'Import From US'
    },
    {
      attributeTagId: 'AT4',
      attributeType: 'document',
      applyTo: 'pi',
      tagName: 'Import From Chaina'
    },
    {
      attributeTagId: 'AT5',
      attributeType: 'document',
      applyTo: 'si',
      tagName: 'Export to India'
    },
    {
      attributeTagId: 'AT6',
      attributeType: 'transaction',
      applyTo: null,
      tagName: 'Mobile Items'
    },
    {
      attributeTagId: 'AT7',
      attributeType: 'transaction',
      applyTo: null,
      tagName: 'Clothing Items'
    },
    {
      attributeTagId: 'AT8',
      attributeType: 'transaction',
      applyTo: null,
      tagName: 'Vehicle Parts'
    },
    {
      attributeTagId: 'AT9',
      attributeType: 'master',
      applyTo: 'customerMaster',
      tagName: 'Local Wholesale Customer'
    },
    {
      attributeTagId: 'AT10',
      attributeType: 'master',
      applyTo: 'customerMaster',
      tagName: 'Local Retail Customer'
    },
    {
      attributeTagId: 'AT11',
      attributeType: 'master',
      applyTo: 'customerMaster',
      tagName: 'India Export Customer'
    },
    {
      attributeTagId: 'AT12',
      attributeType: 'master',
      applyTo: 'vendorMaster',
      tagName: 'Local Distributor'
    },
    {
      attributeTagId: 'AT13',
      attributeType: 'master',
      applyTo: 'vendorMaster',
      tagName: 'Local Factory'
    },
    {
      attributeTagId: 'AT14',
      attributeType: 'master',
      applyTo: 'vendorMaster',
      tagName: 'US Supplier'
    },
    {
      attributeTagId: 'AT15',
      attributeType: 'master',
      applyTo: 'vendorMaster',
      tagName: 'China Supplier'
    },
    {
      attributeTagId: 'AT16',
      attributeType: 'master',
      applyTo: 'vendorMaster',
      tagName: 'India Supplier'
    },
    {
      attributeTagId: 'AT17',
      attributeType: 'master',
      applyTo: 'productMaster',
      tagName: 'Marked Expiry Items'
    },
    {
      attributeTagId: 'AT18',
      attributeType: 'master',
      applyTo: 'productMaster',
      tagName: 'Imported Items'
    },
    {
      attributeTagId: 'AT19',
      attributeType: 'master',
      applyTo: 'productMaster',
      tagName: 'Service as a Product'
    },
    
  ];

  getAttributeTags(pageRequest: PageRequest): Observable<PaginatedData<AttributeTag> | undefined> {
    if (APP_CONSTANTS.IS_BACKEND_AVAILABLE) {
      // Backend is available - make actual API call
      let request = this.http.get<ApiResponse<any>>(
        `${APP_CONSTANTS.API_URL}/api/attributeTag`, 
        { params: this.buildHttpParams(pageRequest) }
      );
      
      return request.pipe(
        map(response => ({
          totalCount: response.data.totalCount,
          data: response.data.data.map((item: any) => ({
            attributeTagId: item.attributeTagId,
            attributeType: item.attributeType,
            applyTo: item.applyTo,
            tagName: item.tagName
          })),
          nextPage: response.data.nextPage,
          previousPage: response.data.previousPage
        }))
      );
    } else {
      // Backend is NOT available - return static data
      return this.getStaticAttributeTags(pageRequest);
    }
  }

  private getStaticAttributeTags(pageRequest: PageRequest): Observable<PaginatedData<AttributeTag>> {
    // Apply filtering based on search criteria
    let filteredData = [...this.AttributeTagMockData];
    
    if (pageRequest.search && pageRequest.search.length > 0) {
      pageRequest.search.forEach(search => {
        filteredData = filteredData.filter(item => {
          const value = item[search.field as keyof AttributeTag];
          return value && value.toString().toLowerCase().includes(search.value.toString().toLowerCase());
        });
      });
    }

    // Apply sorting
    if (pageRequest.sort && pageRequest.sort.length > 0) {
      pageRequest.sort.forEach(sort => {
        filteredData.sort((a, b) => {
          const aVal = a[sort.field as keyof AttributeTag];
          const bVal = b[sort.field as keyof AttributeTag];
          
          if (aVal === null || aVal === undefined || bVal === null || bVal === undefined) {
            return 0;
          }
          if (sort.order === 'ASC') {
            return aVal > bVal ? 1 : -1;
          } else {
            return aVal < bVal ? 1 : -1;
          }
        });
      });
    }

    // Apply pagination
    const totalCount = filteredData.length;
    const startIndex = this.getStartIndexFromPageData(pageRequest.page);
    const endIndex = Math.min(startIndex + pageRequest.size, totalCount);
    const paginatedData = filteredData.slice(startIndex, endIndex);

    // Create response
    return of({
      totalCount: totalCount,
      data: paginatedData,
      nextPage: endIndex < totalCount ? this.getNextPageData(pageRequest) : undefined,
      previousPage: startIndex > 0 ? this.getPreviousPageData(pageRequest) : undefined
    });
  }

  // Helper method to build HTTP params
  private buildHttpParams(pageRequest: PageRequest): HttpParams {
    let params = new HttpParams()
      .set('size', pageRequest.size.toString());

    if (pageRequest.page) {
      params = params.set('page', JSON.stringify(pageRequest.page));
    }

    if (pageRequest.sort) {
      params = params.set('sort', JSON.stringify(pageRequest.sort));
    }

    if (pageRequest.search) {
      params = params.set('search', JSON.stringify(pageRequest.search));
    }

    return params;
  }

  // Helper methods for pagination calculation
  private getStartIndexFromPageData(pageData?: PageData[]): number {
    if (!pageData || pageData.length === 0) return 0;
    
    // Assuming pageData contains field 'pageNumber' or similar
    const pageField = pageData.find(p => p.field === 'pageNumber');
    if (pageField && typeof pageField.value === 'number') {
      return pageField.value * (pageData.find(p => p.field === 'pageSize')?.value as number || 10);
    }
    return 0;
  }

  private getNextPageData(pageRequest: PageRequest): PageData[] {
    const currentPage = this.getCurrentPageNumber(pageRequest);
    return [{ field: 'pageNumber', value: currentPage + 1 }];
  }

  private getPreviousPageData(pageRequest: PageRequest): PageData[] {
    const currentPage = this.getCurrentPageNumber(pageRequest);
    return [{ field: 'pageNumber', value: currentPage - 1 }];
  }

  private getCurrentPageNumber(pageRequest: PageRequest): number {
    const pageField = pageRequest.page?.find(p => p.field === 'pageNumber');
    return pageField && typeof pageField.value === 'number' ? pageField.value : 0;
  }

}
