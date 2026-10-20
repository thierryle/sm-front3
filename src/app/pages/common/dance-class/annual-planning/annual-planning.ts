import {Component, computed, inject, input, OnInit} from '@angular/core';
import {Router} from "@angular/router";
import {CodeLabel, daysOfWeek, STRUCTURE_PATH} from "@/services/referentiel-service";
import {LocalTime} from "@/pages/common/local-time";
import {DanceClassWithTeachersDto, SchoolWithPricesAndClosedDatesDto} from "sm-swagger-client";
import {Card} from "primeng/card";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {Checkbox, CheckboxChangeEvent} from "primeng/checkbox";
import {Button} from "primeng/button";
import {UserPrincipal} from "@/security/user-principal";
import {DanceClass2Pipe} from "@/pipes/dance-class2-pipe";
import {DanceClassesOfADay, DanceClassService} from "@/services/dance-class.service";

@Component({
    selector: 'app-annual-planning',
    imports: [
        Card,
        DanceClass2Pipe,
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
    danceClassService = inject(DanceClassService);

    // Paramètres input
    user = input<UserPrincipal | null>(null);
    danceClasses = input.required<Array<DanceClassWithTeachersDto>>();
    school = input.required<SchoolWithPricesAndClosedDatesDto>();

    danceClassesByDay = computed(() => this.danceClassService.extractDanceClassesByDay(this.danceClasses()));

    form?: FormGroup;
    nbChecked: number = 0;

    ngOnInit(): void {
        const formArray: FormGroup[] = this.danceClassesByDay().map(day => this.newDayForm(day));
        this.form = this.formBuilder.group({
            days: this.formBuilder.array(formArray),
            forChild: [false]
        });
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
        const danceClasses: Array<DanceClassWithTeachersDto> = new Array<DanceClassWithTeachersDto>();
        this.form!.get('days')?.value.forEach((day: any) => {
            day.danceClasses.filter((danceClassForm: any) => danceClassForm.checked).forEach((danceClassForm: any) => {
                danceClasses.push(danceClassForm.danceClass);
            });
        });
        const forChild: boolean = this.form!.get('forChild')?.value;

        if (this.user()) {
            // Utilisateur connecté
            this.router.navigate([STRUCTURE_PATH, this.school().id, 'summary'], {state: {danceClassesList: danceClasses, forChild: forChild}});
        } else {
            // Utilisateur non-connecté
            this.router.navigate([STRUCTURE_PATH, this.school().id, 'connexion'], {state: {danceClassesList: danceClasses, forChild: forChild}});
        }
    }
}
