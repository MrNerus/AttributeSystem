import { PageData } from "./pageRequest";

export enum StatusEnum {
    SUCCESS = 'SUCCESS',
    INFO = 'INFO',
    WARNING = 'WARNING',
    ERROR = 'ERROR'
}

export interface ApiResponse<T> {
    message: string;
    status: StatusEnum | number;
    data: T;
}

export interface PaginatedData<T> {
    totalCount: number;
    data: T[];
    nextPage?: PageData[];
    previousPage?: PageData[];
}
