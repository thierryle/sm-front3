import {Component, effect, inject, Signal, WritableSignal} from '@angular/core';
import {BaseEdit} from "@/pages/common/base-edit";
import {
    EventControllerService,
    EventWithTeachersDto,
    ImageControllerService,
    ImageDetailDto,
    PersonControllerService,
    PersonDto,
    RoomControllerService,
    RoomDto,
    SchoolDetailDto,
    SchoolWithPricesDto
} from "sm-swagger-client";
import {Observable, of, tap} from "rxjs";
import {CodeLabel, EditTab, restrictions} from "@/services/referentiel-service";
import {EventFormService} from "@/pages/service/event-form-service";
import {FormArray, FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {map} from "rxjs/operators";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputText, InputTextModule} from "primeng/inputtext";
import {InputMaskModule} from 'primeng/inputmask';
import {Button} from "primeng/button";
import {UploadImage} from "@/pages/common/upload-image/upload-image";
import {Select} from "primeng/select";
import {DatePicker} from "primeng/datepicker";
import {InputNumber} from "primeng/inputnumber";
import {PersonPipe} from "@/pipes/person-pipe";

@Component({
    selector: 'app-edit-event',
    imports: [
        FormsModule,
        ReactiveFormsModule,
        InputFrame,
        InputText,
        Button,
        UploadImage,
        Select,
        DatePicker,
        InputTextModule,
        InputMaskModule,
        InputNumber,
        PersonPipe
    ],
    templateUrl: './edit-event.html',
    standalone: true,
    styleUrl: './edit-event.scss'
})
export class EditEvent extends BaseEdit<EventWithTeachersDto> {
    eventControllerService = inject(EventControllerService);
    imageControllerService = inject(ImageControllerService);
    roomControllerService = inject(RoomControllerService);
    eventFormService = inject(EventFormService);
    personControllerService = inject(PersonControllerService);

    readonly restrictions: CodeLabel[] = restrictions;

    schools: Signal<Array<SchoolDetailDto>> = this.dialogConfig.data.schools; // Toutes les écoles de l'utilisateur
    school: Signal<SchoolWithPricesDto | undefined> = this.dialogConfig.data.school; // Ecole sélectionnée

    rooms?: Array<RoomDto>;
    teachers?: Array<PersonDto>;
    minDate: Date = new Date();
    nbRegistered: number = 0;

    // Formulaires
    form: FormGroup = this.eventFormService.new(this.school()?.id, this.object());
    imageForm: FormGroup = this.eventFormService.newImageForm();

    constructor() {
        super();
        if (this.object()) {
            this.eventControllerService.findRegisteredStudents(this.object()!.id!).subscribe((registered: Array<number>) => {
                this.nbRegistered = registered.length;
            });
            // this.onSchoolChange(this.object()!.school!.id!);
        }
        if (this.school()) {
            this.onSchoolChange(this.school()!.id!);
        }
        this.handleValidity();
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
                default:
                    break;
            }
        });

        this.form.statusChanges.subscribe(status => this.checkStatus(EditTab.Infos, status));
        this.imageForm.statusChanges.subscribe(status => this.checkStatus(EditTab.Image, status));
    }

    save(): Observable<any> {
        switch (this.tab()) {
            case EditTab.Infos:
                const eventDto: EventWithTeachersDto = this.eventFormService.toBean(this.form);
                if (this.object() === undefined) {
                    return this.eventControllerService.createEvent(eventDto).pipe(
                        tap(result => {
                            eventDto.id = result.id;
                            this.object.set(eventDto);
                            this.tab.set(EditTab.Image)
                        }),
                        map(() => false)
                    );
                }
                return this.eventControllerService.updateEvent(eventDto).pipe(
                    map(() => true)
                );
            case EditTab.Image:
                const image: ImageDetailDto = this.eventFormService.toImageBean(this.imageForm);
                return this.imageControllerService.setEventImage(this.object()!.id!, image).pipe(
                    map(() => true)
                );
            default:
                return of(false);
        }
    }

    /**
     * Lorsqu'on sélectionne une école, il faut récupérer les salles et les profs.
     * @param schoolId
     */
    onSchoolChange(schoolId: number) {
        this.roomControllerService.findRoomsBySchoolId(schoolId).subscribe((rooms: Array<RoomDto>)=> {
            this.rooms = rooms;
        });
        this.personControllerService.findPeopleByCriteria(undefined, undefined, undefined, schoolId, 'TEACHER').subscribe((teachers: Array<PersonDto>) => {
           this.teachers = teachers;
        });
    }

    onStartDateSelect(event: Date) {
        this.eventFormService.updateEndDate(this.form, event);
    }

    get teachersForm(): FormArray {
        return this.form.get('teachers') as FormArray;
    }

    addTeacher() {
        this.teachersForm.push(this.eventFormService.newTeacherForm());
    }

    deleteTeacher(index: number) {
        this.teachersForm.removeAt(index);
    }

    // isTeacherInvalid(controlName: string, index: number): boolean {
    //     const control = this.form.get(`teachers.${index}.${controlName}`);
    //     if (!control) {
    //         return false;
    //     }
    //     return control.invalid && (control.touched || this.submitted);
    // }

    get optionsForm(): FormArray {
        return this.form.get('options') as FormArray;
    }

    addOption() {
        this.optionsForm.push(this.eventFormService.newOptionForm());
    }

    deleteOption(index: number) {
        this.optionsForm.removeAt(index);
    }

    // isOptionInvalid(controlName: string, index: number): boolean {
    //     const control = this.form.get(`options.${index}.${controlName}`);
    //     if (!control) {
    //         throw new Error(`Contrôle inexistant : options.${index}.${controlName}`);
    //     }
    //     return control.invalid && (control.touched || this.submitted);
    // }
    //
    // isOptionNew(index: number): boolean {
    //     const control = this.form.get(`options.${index}.id`);
    //     if (!control) {
    //         throw new Error(`Contrôle inexistant : options.${index}.id`);
    //     }
    //     return !control.value;
    // }

    get servicesForm(): FormArray {
        return this.form.get('services') as FormArray;
    }

    addService() {
        this.servicesForm.push(this.eventFormService.newServiceForm());
    }

    deleteService(index: number) {
        this.servicesForm.removeAt(index);
    }

    // isServiceInvalid(controlName: string, index: number): boolean {
    //     const control = this.form.get(`services.${index}.${controlName}`);
    //     if (!control) {
    //         return false;
    //     }
    //     return control.invalid && (control.touched || this.submitted);
    // }
    //
    // isServiceNew(index: number): boolean {
    //     const control = this.form.get(`services.${index}.id`);
    //     if (!control) {
    //         throw new Error(`Contrôle inexistant : services.${index}.id`);
    //     }
    //     return !control.value;
    // }

    get timesForm(): FormArray {
        return this.form.get('times') as FormArray;
    }

    addTime() {
        this.timesForm.push(this.eventFormService.newTimeForm());
    }

    deleteTime(index: number) {
        this.timesForm.removeAt(index);
    }

    // isTimeInvalid(controlName: string, index: number): boolean {
    //     const control = this.form.get(`times.${index}.${controlName}`);
    //     if (!control) {
    //         return false;
    //     }
    //     return control.invalid && (control.touched || this.submitted);
    // }
    //
    // isTimeNew(index: number): boolean {
    //     const control = this.form.get(`times.${index}.id`);
    //     if (!control) {
    //         throw new Error(`Contrôle inexistant : times.${index}.id`);
    //     }
    //     return !control.value;
    // }
}
