import {Component, effect, inject} from '@angular/core';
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
    SchoolDetailDto
} from "sm-swagger-client";
import {EMPTY, Observable, tap} from "rxjs";
import {CodeLabel, EditTab, restrictions} from "@/services/referentiel-service";
import {EventFormService} from "@/pages/service/event-form-service";
import {FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {map} from "rxjs/operators";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {InputText, InputTextModule} from "primeng/inputtext";
import {InputMaskModule} from 'primeng/inputmask';
import {Button} from "primeng/button";
import {UploadImage} from "@/pages/common/upload-image/upload-image";
import {Select} from "primeng/select";
import {Textarea} from "primeng/textarea";
import {DatePicker} from "primeng/datepicker";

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
        Textarea,
        DatePicker,
        InputTextModule,
        InputMaskModule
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

    schools: Array<SchoolDetailDto> = this.dialogConfig.data.schools;
    rooms: Array<RoomDto> | undefined;
    teachers: Array<PersonDto> | undefined;

    // Formulaires
    form: FormGroup = this.eventFormService.new(this.object());
    imageForm: FormGroup = this.eventFormService.newImageForm();

    value1: string | undefined;

    constructor() {
        super();
        if (this.object()) {
            this.onSchoolChange(this.object()!.school!.id!);
        } else if (this.schools.length === 1) {
            this.eventFormService.updateSchoolId(this.form, this.schools[0].id!);
            this.onSchoolChange(this.schools[0].id!);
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
                return this.eventControllerService.updateEvent(eventDto);
                // return EMPTY;
            case EditTab.Image:
                const image: ImageDetailDto = this.eventFormService.toImageBean(this.imageForm);
                return this.imageControllerService.setEventImage(this.object()!.id!, image);
            default:
                return EMPTY;
        }
    }

    /**
     * Lorsqu'on sélectionne une école, il faut récupérer les salles et les profs.
     * @param eventId
     */
    onSchoolChange(eventId: number) {
        this.roomControllerService.findRoomsBySchoolId(eventId).subscribe((rooms: Array<RoomDto>)=> {
            this.rooms = rooms;
        });
        this.personControllerService.findPeopleByCriteria(undefined, undefined, undefined, eventId, 'DIRECTOR').subscribe((teachers: Array<PersonDto>) => {
           this.teachers = teachers;
        });
    }
}
