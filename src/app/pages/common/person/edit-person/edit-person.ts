import {Component, effect, inject} from '@angular/core';
import {FormArray, FormGroup, ReactiveFormsModule} from "@angular/forms";
import {InputText} from "primeng/inputtext";
import {Message} from "primeng/message";
import {Select} from "primeng/select";
import {
    DanceClassControllerService,
    DanceClassDto,
    ImageControllerService,
    ImageDetailDto,
    PersonControllerService,
    PersonDetailAndDanceClassesDto,
    PersonDetailDto,
    ResetPasswordDto,
    SchoolDetailDto
} from "sm-swagger-client";
import {DatePickerModule} from 'primeng/datepicker';
import {Button} from "primeng/button";
import {Observable, of, tap} from "rxjs";
import {UploadImage} from "@/pages/common/upload-image/upload-image";
import {Password} from "primeng/password";
import {CodeLabel, EditTab, genders, personStatuses, roles, schoolRoles} from "@/services/referentiel-service";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {map} from "rxjs/operators";
import {PersonFormService} from "@/pages/service/person-form-service";
import {BaseEdit} from "@/pages/common/base-edit";

@Component({
    selector: 'app-edit-person',
    imports: [
        ReactiveFormsModule,
        InputText,
        Message,
        Select,
        DatePickerModule,
        Button,
        UploadImage,
        Password,
        InputFrame
    ],
    templateUrl: './edit-person.html',
    standalone: true,
    styleUrl: './edit-person.scss',
})
export class EditPerson extends BaseEdit<PersonDetailDto> {
    personControllerService = inject(PersonControllerService);
    imageControllerService = inject(ImageControllerService);
    danceClassControllerService = inject(DanceClassControllerService);
    personFormService = inject(PersonFormService);

    readonly schoolRoles: CodeLabel[] = schoolRoles;
    readonly roles: CodeLabel[] = roles;
    readonly genders: CodeLabel[] = genders;
    readonly personStatuses: CodeLabel[] = personStatuses;

    schools: Array<SchoolDetailDto> = this.dialogConfig.data.schools;
    allDanceClasses: Array<DanceClassDto> | undefined;
    personDanceClasses: Array<DanceClassDto> | undefined;

    // Formulaires
    form: FormGroup = this.personFormService.new(this.object());
    imageForm: FormGroup = this.personFormService.newImageForm();
    passwordForm: FormGroup = this.personFormService.newPasswordForm();

    constructor() {
        super();
        this.handleValidity();

        if (this.role() === 'DIRECTOR') {
            this.danceClassControllerService.findDanceClassesInPerimeter().subscribe(result => {
                this.allDanceClasses = result;
            });
            if (this.object()) {
                this.danceClassControllerService.findDanceClassesByStudentInPerimeter(this.object()!.id!).subscribe(result => {
                    this.personDanceClasses = result;
                    this.personDanceClasses?.forEach(personDanceClass => this.addDanceClass(personDanceClass));
                });
            }
        }
    }

    private handleValidity() {
        this.valid.set(this.form.valid);

        // Choix de l'onglet dans le header
        effect(() => {
            switch (this.tab()) {
                case EditTab.Infos:
                    this.valid.set(this.form.valid);
                    break;
                case EditTab.Image:
                    this.valid.set(this.imageForm.valid);
                    break;
                case EditTab.Password:
                    this.valid.set(this.passwordForm.valid);
                    break;
                default:
                    break;
            }
        });

        this.form.statusChanges.subscribe(status => this.checkStatus(EditTab.Infos, status));
        this.passwordForm.statusChanges.subscribe(status => this.checkStatus(EditTab.Password, status));
        this.imageForm.statusChanges.subscribe(status => this.checkStatus(EditTab.Image, status));
    }

    save(): Observable<boolean> {
        switch (this.tab()) {
            case EditTab.Infos:
                // const personDetailDto: PersonDetailDto = this.personFormService.toBean(this.form);
                if (this.object() === undefined) {
                    return this.createPerson().pipe(
                        tap(result => {
                            this.object.set(result);
                            this.personFormService.updatePersonId(this.form, this.object()!.id);
                            this.tab.set(EditTab.Image)
                        }),
                        map(() => false)
                    );
                }
                return this.updatePerson().pipe(
                    map(() => true)
                );
            case EditTab.Image:
                const image: ImageDetailDto = this.personFormService.toImageBean(this.imageForm);
                if (this.creating) {
                    // En création, on ne ferme pas immédiatement la modale
                    return this.imageControllerService.setPersonAvatar1(this.object()!.id!, image).pipe(
                        tap(result => {
                            this.object.update(value => ({...value!, thumbnail: image}));
                            this.tab.set(EditTab.Password);
                        }),
                        map(() => false)
                    );
                }
                return this.imageControllerService.setPersonAvatar1(this.object()!.id!, image).pipe(
                    map(() => true)
                );
            case EditTab.Password:
                const password: ResetPasswordDto = this.personFormService.toPasswordBean(this.passwordForm);
                return this.personControllerService.resetPassword(this.object()!.id!, password).pipe(
                    map(() => true)
                );
            default:
                return of(false);
        }
    }

    private createPerson(): Observable<PersonDetailDto> {
        if (this.role() === 'ADMIN') {
            const personDetailDto: PersonDetailDto = this.personFormService.toBean(this.form);
            return this.personControllerService.createPerson(personDetailDto);
        }
        const personDetailAndDanceClassesDto: PersonDetailAndDanceClassesDto = this.personFormService.toBeanWithDanceClasses(this.form);
        return this.personControllerService.createPersonWithDanceClasses(personDetailAndDanceClassesDto);
    }

    private updatePerson(): Observable<PersonDetailDto> {
        if (this.role() === 'ADMIN' || this.role() === 'STUDENT') {
            const personDetailDto: PersonDetailDto = this.personFormService.toBean(this.form);
            return this.personControllerService.updatePerson(personDetailDto);
        }
        const personDetailAndDanceClassesDto: PersonDetailAndDanceClassesDto = this.personFormService.toBeanWithDanceClasses(this.form);
        return this.personControllerService.updatePersonWithDanceClasses(personDetailAndDanceClassesDto);
    }

    get schoolRelations(): FormArray {
        return this.form.get('schoolRelations') as FormArray;
    }

    addSchoolRelation() {
        this.schoolRelations.push(this.personFormService.newSchoolRelationForm());
    }

    deleteSchoolRelation(index: number) {
        this.schoolRelations.removeAt(index);
    }

    isSchoolRelationInvalid(controlName: string, index: number): boolean {
        const control = this.form.get(`schoolRelations.${index}.${controlName}`);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    get danceClasses(): FormArray {
        return this.form.get('danceClasses') as FormArray;
    }

    addDanceClass(danceClass?: DanceClassDto) {
        this.danceClasses.push(this.personFormService.newDanceClassForm(danceClass));
    }

    deleteDanceClass(index: number) {
        this.danceClasses.removeAt(index);
    }

    isDanceClassInvalid(controlName: string, index: number): boolean {
        const control = this.form.get(`danceClasses.${index}.${controlName}`);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }
}
