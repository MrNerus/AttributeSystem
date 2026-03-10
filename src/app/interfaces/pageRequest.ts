export interface PageRequest {
    page?: PageData[];
    size: number;
    sort?: SortData[];
    search?: SearchData[];
}

export interface SearchData {
    field: string;
    value: any;
}

export interface SortData {
    field: string;
    order: string;
}

export interface PageData {
    field: string;
    value: any;
}