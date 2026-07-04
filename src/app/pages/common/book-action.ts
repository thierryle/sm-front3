import {BookListDto, BookResultDto} from "sm-swagger-client";

export class BookAction {
    bookResult: BookResultDto | undefined;
    bookList: BookListDto | undefined;
}
