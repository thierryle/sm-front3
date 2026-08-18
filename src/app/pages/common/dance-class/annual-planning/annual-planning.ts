import {Component, inject, input, OnInit} from '@angular/core';
import {Router} from "@angular/router";
import {CodeLabel, daysOfWeek} from "@/services/referentiel-service";
import {LocalTime} from "@/pages/common/local-time";
import {DanceClassWithTeachersDto, SchoolWithPricesAndClosedDatesDto} from "sm-swagger-client";
import {Card} from "primeng/card";
import {DanceClassPipe} from "@/pipes/dance-class-pipe";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {Checkbox, CheckboxChangeEvent} from "primeng/checkbox";
import {Button} from "primeng/button";
import {UserPrincipal} from "@/security/user-principal";

interface DanceClassesOfADay {
    day: CodeLabel;
    danceClasses: Array<DanceClassWithTeachersDto>;
}

@Component({
    selector: 'app-annual-planning',
    imports: [
        Card,
        DanceClassPipe,
        FormsModule,
        ReactiveFormsModule,
        Checkbox,
        Button
    ],
    templateUrl: './annual-planning.html',
    styleUrl: './annual-planning.scss',
    standalone: true
})
export class AnnualPlanning implements OnInit {
    router = inject(Router);
    formBuilder = inject(FormBuilder);
    // dialogService = inject(DialogService);
    user = input<UserPrincipal | null>(null);
    danceClasses = input.required<Array<DanceClassWithTeachersDto>>();
    school = input.required<SchoolWithPricesAndClosedDatesDto>();

    // danceClassesByDay: Map<string, Map<string, Array<DanceClassWithTeachersDto>>> = new Map();
    danceClassesByDay?: DanceClassesOfADay[];
    form?: FormGroup;
    nbChecked: number = 0;

    // constructor() {
    //     effect(() => {
    //         this.extractDaysOfWeek(this.danceClasses());
    //     });
    // }

    ngOnInit(): void {
        this.danceClassesByDay = this.extractDaysOfWeek(this.danceClasses());

        const formArray: FormGroup[] = this.danceClassesByDay.map(day => this.newDayForm(day));
        this.form = this.formBuilder.group({
            days: this.formBuilder.array(formArray),
            forChild: [false]
        });

        // const formArray: FormGroup[] = this.danceClasses().map(danceClass => this.newCheckBoxForm(danceClass));
        // this.danceClassesForm = this.formBuilder.group({
        //     danceClasses: this.formBuilder.array(formArray)
        // });
    }

    private newDayForm(day: DanceClassesOfADay): FormGroup {
        const formArray: FormGroup[] = day.danceClasses.map(danceClass => this.newDanceClassesForm(danceClass));
        return this.formBuilder.group({
            danceClasses: this.formBuilder.array(formArray)
        });
    }

    private newDanceClassesForm(danceClass: DanceClassWithTeachersDto): FormGroup {
        return this.formBuilder.group({
            danceClass: [danceClass],
            checked: [false]
        });
    }

    private extractDaysOfWeek(danceClasses: Array<DanceClassWithTeachersDto>): Array<DanceClassesOfADay> {
        const danceClassesByDay: Array<DanceClassesOfADay> = new Array<DanceClassesOfADay>();
        daysOfWeek.forEach((dayOfWeek: CodeLabel) => {
            const danceClassesOfADay = danceClasses.filter((danceClass: DanceClassWithTeachersDto) => danceClass.dayOfWeek === dayOfWeek.code);
            if (danceClassesOfADay.length > 0) {
                danceClassesOfADay.sort((danceClass1, danceClass2) => {
                    const localTime1 = new LocalTime(danceClass1.startTime!);
                    const localTime2 = new LocalTime(danceClass2.startTime!);
                    return localTime1.compareTo(localTime2);
                });
                danceClassesByDay.push({
                    day: dayOfWeek,
                    danceClasses: danceClassesOfADay
                });
            }
        });
        return danceClassesByDay;
    }

    /**
     * Coche ou décohe d'une checkbox.
     * Il faut au moins une checkbox de cochée pour que le bouton d'inscription soit actif.
     * @param event
     */
    toggle(event: CheckboxChangeEvent) {
        if (event.checked === true) {
            this.nbChecked++;
        } else {
            this.nbChecked--;
        }
    }

    validate() {
        // const danceClasses: Array<DanceClassWithTeachersDto> = new Array<DanceClassWithTeachersDto>();
        const danceClasses: Array<number> = new Array<number>();
        this.form!.get('days')?.value.forEach((day: any) => {
            day.danceClasses.filter((danceClassForm: any) => danceClassForm.checked).forEach((danceClassForm: any) => {
                // console.log('danceClass', danceClassForm);
                danceClasses.push(danceClassForm.danceClass.id);
            });
        });

        if (this.user()) {
            // Utilisateur connecté
            this.router.navigate(['booking', this.school().id, 'summary'], {state: {danceClassesList: danceClasses}});
        } else {
            // Utilisateur non-connecté
            this.router.navigate(['booking', this.school().id, 'connexion'], {state: {danceClassesList: danceClasses}});
        }
    }
}
