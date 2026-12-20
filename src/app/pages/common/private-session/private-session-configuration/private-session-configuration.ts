import {Component, effect, inject, input, OnInit, output, signal} from '@angular/core';
import {
    PrivateSessionClassControllerService,
    PrivateSessionClassDto,
    PrivateSessionControllerService,
    PrivateSessionDto, RoomControllerService, RoomDto,
    SchoolWithPricesDto
} from "sm-swagger-client";
import {AbstractControl, FormArray, FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {PrivateSessionConfigurationFormService} from "@/pages/service/private-session-configuration-form-service";
import {Button} from "primeng/button";
import {InputFrame} from "@/pages/common/input-frame/input-frame";
import {Card} from "primeng/card";
import {InputMask} from "primeng/inputmask";
import {ConfirmationService, MessageService} from "primeng/api";
import {Toast} from "primeng/toast";
import {TableModule} from "primeng/table";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";
import {SIZE_MD} from "@/services/referentiel-service";
import {Footer} from "@/pages/common/footer/footer";
import {
    EditPrivateSessionClass
} from "@/pages/common/private-session/edit-private-session-class/edit-private-session-class";
import {ConfirmDialog} from "primeng/confirmdialog";

@Component({
    selector: 'app-private-session-configuration',
    imports: [
        FormsModule,
        ReactiveFormsModule,
        Card,
        Button,
        InputFrame,
        InputMask,
        Toast,
        TableModule,
        ConfirmDialog
    ],
    providers: [MessageService, DialogService, ConfirmationService],
    templateUrl: './private-session-configuration.html',
    styleUrl: './private-session-configuration.scss'
})
export class PrivateSessionConfiguration {
    privateSession = input<PrivateSessionDto>();
    school = input.required<SchoolWithPricesDto>();
    privateSessionClasses = input.required<Array<PrivateSessionClassDto>>();
    refresh = output();

    private privateSessionConfigurationFormService = inject(PrivateSessionConfigurationFormService);
    private privateSessionControllerService = inject(PrivateSessionControllerService);
    private privateSessionClassControllerService = inject(PrivateSessionClassControllerService);
    private roomControllerService = inject(RoomControllerService);
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);
    private dialogService = inject(DialogService);

    form?: FormGroup;
    submitted: boolean = false;

    constructor() {
        effect(() => {
            this.form = this.privateSessionConfigurationFormService.new(this.school().id!, this.privateSession());
        });
    }

    get days(): FormArray {
        return this.form!.get('days') as FormArray;
    }

    asFormGroup(control: AbstractControl): FormGroup {
        return control as FormGroup;
    }

    openingHours(control: AbstractControl): FormArray {
        return (control as FormGroup).get('openingHours') as FormArray;
    }

    addOpeningHour(control: AbstractControl) {
        this.openingHours(control).push(this.privateSessionConfigurationFormService.newOpeningHourForm(control.value.dayOfWeek.code));
    }

    deleteOpeningHour(control: AbstractControl, index: number) {
        this.openingHours(control).removeAt(index);
    }

    isInvalid(form: FormGroup, controlName: string): boolean {
        const control = form.get(controlName);
        if (!control) {
            return false;
        }
        return control.invalid && (control.touched || this.submitted);
    }

    validate() {
        const privateSession: PrivateSessionDto = this.privateSessionConfigurationFormService.toBean(this.form!);
        if (this.privateSession()) {
            this.privateSessionControllerService.updatePrivateSession(privateSession).subscribe((result: PrivateSessionDto) => {
                this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La mise à jour a été effectuée avec succès'});
                this.refresh.emit();
            });
        } else {
            this.privateSessionControllerService.createPrivateSession(privateSession).subscribe((result: PrivateSessionDto) => {
                // this.privateSessionConfigurationFormService.updateId(this.form!, result.id!);
                // this.privateSession.set(result);
                this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La création a été effectuée avec succès'});
                this.refresh.emit();
            });
        }
    }

    onEdit(privateSessionClass: PrivateSessionClassDto) {
        this.roomControllerService.findRoomsBySchoolId(this.school().id!).subscribe((rooms: Array<RoomDto>)=> {
            const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditPrivateSessionClass, {
                data: {
                    object: signal<PrivateSessionClassDto | undefined>(privateSessionClass),
                    privateSession: signal<PrivateSessionDto>(this.privateSession()!),
                    rooms: signal<Array<RoomDto>>(rooms),
                    submit: new Subject<boolean>(),
                    valid: signal<boolean>(false)
                },
                focusOnShow: false,
                width: SIZE_MD,
                templates: {
                    footer: Footer
                }
            });

            dialogRef?.onClose.subscribe((sent: boolean) => {
                if (sent) {
                    this.refresh.emit();
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Cours',
                        detail: 'Le cours a été mis à jour avec succès'
                    });
                }
            });
        });
    }

    onDelete(privateSessionClass: PrivateSessionClassDto) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir supprimer ${privateSessionClass.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.privateSessionClassControllerService.deletePrivateSessionClassById(privateSessionClass.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.refresh.emit();
                });
            }
        });
    }

    onAddClass() {
        if (!this.privateSession()!) {
            console.log('Aucune configuration enregistrée');
            return;
        }
        this.roomControllerService.findRoomsBySchoolId(this.school().id!).subscribe((rooms: Array<RoomDto>)=> {
            const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditPrivateSessionClass, {
                data: {
                    object: signal<PrivateSessionClassDto | undefined>(undefined),
                    privateSession: signal<PrivateSessionDto>(this.privateSession()!),
                    rooms: signal<Array<RoomDto>>(rooms),
                    submit: new Subject<boolean>(),
                    valid: signal<boolean>(false)
                },
                focusOnShow: false,
                width: SIZE_MD,
                templates: {
                    footer: Footer
                }
            });

            dialogRef?.onClose.subscribe((sent: boolean) => {
                if (sent) {
                    this.refresh.emit();
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Cours',
                        detail: 'Le cours a été créé avec succès'
                    });
                }
            });
        });
    }
}
