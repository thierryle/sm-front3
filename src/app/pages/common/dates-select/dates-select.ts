import {Component, inject, signal, WritableSignal} from '@angular/core';
import {Observable, of} from "rxjs";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from "@angular/forms";
import {
    BookListDto,
    BookResultDto,
    ClassInstanceControllerService,
    DanceClassControllerService,
    DanceClassWithTeachersDto
} from "sm-swagger-client";
import {map} from "rxjs/operators";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {formatDate} from "@angular/common";
import {MultiSelectModule} from "primeng/multiselect";
import {UserPrincipal} from "@/security/user-principal";
import {BookAction} from "@/pages/common/book-action";
import {BaseEditReturn} from "@/pages/common/base-edit-return";

interface DateWrapper {
    label: string;
    value: Date;
}

@Component({
    selector: 'app-dates-select',
    imports: [
        InputFrame,
        FormsModule,
        ReactiveFormsModule,
        MultiSelectModule
    ],
    templateUrl: './dates-select.html',
    styleUrl: './dates-select.scss',
    standalone: true
})
export class DatesSelect extends BaseEditReturn<BookAction>{
    private danceClassControllerService = inject(DanceClassControllerService);
    private classInstanceControllerService = inject(ClassInstanceControllerService);

    danceClass: WritableSignal<DanceClassWithTeachersDto> = this.dialogConfig.data.danceClass;
    user: WritableSignal<UserPrincipal | null> = this.dialogConfig.data.user;

    form: FormGroup;
    formBuilder = inject(FormBuilder);
    danceClassDates = signal<DateWrapper[]>([]);
    noDate: boolean = false;

    constructor() {
        super();

        // Remplissage de la liste des dates
        if (this.danceClass().uniqueDate) {
            const date = new Date(this.danceClass().uniqueDate!);
            const today = new Date();
            today.setHours(0, 0, 0);
            if (date >= today) {
                this.danceClassDates.set([{
                    label: formatDate(date, 'dd/MM/yyyy', 'fr-FR'),
                    value: date
                }]);
            } else {
                this.noDate = true;
            }
        } else {
            this.danceClassControllerService.findFutureDates(this.danceClass().id!).pipe(
                map((datesAsString: Array<string>) => datesAsString.map(dateAsString => {
                    const date = new Date(dateAsString);
                    return {
                        label: formatDate(date, 'dd/MM/yyyy', 'fr-FR'),
                        value: date
                    } as DateWrapper
                }))
            ).subscribe(dates => {
                if (dates.length > 0) {
                    this.danceClassDates.set(dates);
                } else {
                    this.noDate = true;
                }
            });
        }

        this.form = this.formBuilder.group({
            date: [null, Validators.required]
            // dates: this.formBuilder.array([this.newDateForm()])
        });
        this.form.statusChanges.subscribe(status => this.valid.set(status === 'VALID'));
    }

    save(): Observable<BookAction> {
        const bookAction: BookAction = new BookAction();
        const bookList: BookListDto = this.toBean();

        if (!this.user()) {
            // Utilisateur non-connecté
            bookAction.bookList = bookList;
            return of(bookAction);
        }

        return this.classInstanceControllerService.bookClassInstances(bookList).pipe(
            map((bookResult: BookResultDto) => {
                if (bookResult.noMoreSubscriptions === true && bookResult.nbBookings === 0) {
                    // L'utilisateur n'a pas suffisamment de crédit
                    bookAction.bookList = bookList;
                    return bookAction;
                }
                bookAction.bookResult = bookResult;
                return bookAction;
            })
        );
    }

    private toBean(): BookListDto {
        return {
            danceClassId: this.danceClass().id!,
            danceClassDates: this.form.get('date')!.value
        };
    }
}
