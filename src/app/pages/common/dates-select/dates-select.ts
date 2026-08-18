import {Component, inject, WritableSignal} from '@angular/core';
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from "@angular/forms";
import {
    BookListDto,
    BookResultDto,
    ClassInstanceControllerService,
    DanceClassControllerService,
    DanceClassWithTeachersDto,
    SubscriptionControllerService,
    SubscriptionDto
} from "sm-swagger-client";
import {map} from "rxjs/operators";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {formatDate} from "@angular/common";
import {MultiSelectModule} from "primeng/multiselect";
import {UserPrincipal} from "@/security/user-principal";
import {BookAction} from "@/pages/common/book-action";
import TypeEnum = SubscriptionDto.TypeEnum;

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
export class DatesSelect {
    subscriptionControllerService = inject(SubscriptionControllerService);
    danceClassControllerService = inject(DanceClassControllerService);
    classInstanceControllerService = inject(ClassInstanceControllerService);

    dialogRef = inject(DynamicDialogRef);
    dialogConfig = inject(DynamicDialogConfig);

    danceClass: WritableSignal<DanceClassWithTeachersDto> = this.dialogConfig.data.danceClass;
    user: WritableSignal<UserPrincipal | null> = this.dialogConfig.data.user;

    // Validité du bouton de validation (dans le footer)
    valid: WritableSignal<boolean> = this.dialogConfig.data.valid;

    form: FormGroup;
    formBuilder = inject(FormBuilder);
    submitted: boolean = false;
    danceClassDates: DateWrapper[] | undefined;
    noDate: boolean = false;

    constructor() {
        // Le submit est envoyé depuis le footer
        const submit: Subject<boolean> = this.dialogConfig.data.submit;
        submit.subscribe((save: boolean) => {
            if (save) {
                const bookAction: BookAction = new BookAction();
                const bookList: BookListDto = this.toBean();
                if (this.user()) {
                    this.submitted = true;
                    this.subscriptionControllerService.findSubscriptionsOfUser().subscribe((subscriptions: Array<SubscriptionDto>) => {
                        if (this.hasSubscriptionForDanceClass(subscriptions)) {
                            this.classInstanceControllerService.bookClassInstances(bookList).subscribe((bookResult: BookResultDto) => {
                                this.submitted = false;
                                bookAction.bookResult = bookResult;
                                this.dialogRef.close(bookAction);
                            });
                        } else {
                            // L'utilisateur n'a pas suffisamment de crédit
                            this.submitted = false;
                            bookAction.bookList = bookList;
                            this.dialogRef.close(bookAction);
                        }
                    });
                } else {
                    // Utilisateur non-connecté
                    bookAction.bookList = bookList;
                    this.dialogRef.close(bookAction);
                }
            } else {
                this.dialogRef.close();
            }
        });

        if (this.danceClass().uniqueDate) {
            const date = new Date(this.danceClass().uniqueDate!);
            const today = new Date();
            today.setHours(0, 0, 0);
            if (date >= today) {
                this.danceClassDates = [{
                    label: formatDate(date, 'dd/MM/yyyy', 'fr-FR'),
                    value: date
                }];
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
                    this.danceClassDates = dates;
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

    isInvalid(form: FormGroup, controlName: string): boolean {
        const control = form.get(controlName);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    /**
     * Indique si l'utilisateur possède l'abonnement adéquat pour le cours choisi.
     * @param subscriptions
     */
    private hasSubscriptionForDanceClass(subscriptions: Array<SubscriptionDto>): boolean {
        if (!subscriptions || subscriptions.length === 0) {
            return false;
        }
        if (this.danceClass().online) {
            return subscriptions.some(subscription => subscription.school!.id === this.danceClass().school!.id
                && (subscription.type === TypeEnum.NumberOnline || subscription.type === TypeEnum.TrialOnline));
        }
        return subscriptions.some(subscription => subscription.school!.id === this.danceClass().school!.id
            && (subscription.type === TypeEnum.Number || subscription.type === TypeEnum.Trial));
    }

    private toBean(): BookListDto {
        return {
            danceClassId: this.danceClass().id!,
            danceClassDates: this.form.get('date')!.value
        };
    }
}
