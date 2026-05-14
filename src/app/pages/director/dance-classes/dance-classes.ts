import {Component, inject, signal} from '@angular/core';
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {DanceClassControllerService, DanceClassWithTeachersDto, SchoolWithPricesDto} from "sm-swagger-client";
import {ActivatedRoute} from "@angular/router";
import {Button} from "primeng/button";
import {TableModule} from "primeng/table";
import {Subject} from "rxjs";
import {SIZE_MD} from "@/services/referentiel-service";
import {Footer} from "@/pages/common/footer/footer";
import {EditDanceClass} from "@/pages/common/dance-class/edit-dance-class/edit-dance-class";
import {Toolbar} from "primeng/toolbar";
import {Select} from "primeng/select";
import {FormsModule} from "@angular/forms";
import {Toast} from "primeng/toast";
import {ConfirmDialog} from "primeng/confirmdialog";

@Component({
    selector: 'app-dance-classes',
    imports: [
        Button,
        TableModule,
        Toolbar,
        Select,
        FormsModule,
        Toast,
        ConfirmDialog
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './dance-classes.html',
    styleUrl: './dance-classes.scss',
    standalone: true
})
export class DanceClasses {
    danceClassControllerService = inject(DanceClassControllerService);
    route = inject(ActivatedRoute);
    dialogService = inject(DialogService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    // Resolvers
    danceClasses: Array<DanceClassWithTeachersDto> = this.route.snapshot.data['danceClasses'];
    schools: Array<SchoolWithPricesDto> = this.route.snapshot.data['schools'];

    filteredDanceClasses: Array<DanceClassWithTeachersDto> = this.danceClasses;
    selectedSchoolId: number | undefined;

    constructor() {
        if (this.schools && this.schools.length > 0) {
            this.selectedSchoolId = this.schools[0].id!;
            this.onSchoolChange(this.selectedSchoolId);
        }
    }

    onCreate() {
        const danceClassDialogRef: DynamicDialogRef | null = this.dialogService.open(EditDanceClass, {
            header: 'Nouveau cours',
            data: {
                object: signal<DanceClassWithTeachersDto | undefined>(undefined),
                schools: this.schools,
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false)
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                footer: Footer
            }
        });

        danceClassDialogRef?.onClose.subscribe((updated: boolean) => {
            if (updated) {
                this.messageService.add({severity: 'success', summary: 'Ajout', detail: 'L\'ajout a été effectué avec succès'});
                this.danceClassControllerService.findDanceClassesAsRole('DIRECTOR').subscribe(updated => {
                    this.danceClasses = updated;
                });
            }
        });
    }

    editDanceClass(danceClass: DanceClassWithTeachersDto) {
        const danceClassDialogRef: DynamicDialogRef | null = this.dialogService.open(EditDanceClass, {
            header: 'Modification',
            data: {
                object: signal<DanceClassWithTeachersDto | undefined>(danceClass),
                schools: this.schools,
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false)
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                footer: Footer
            }
        });

        danceClassDialogRef?.onClose.subscribe((updated: boolean) => {
            if (updated) {
                this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La mise à jour a été effectuée avec succès'});
                this.danceClassControllerService.findDanceClassesAsRole('DIRECTOR').subscribe(updated => {
                    this.danceClasses = updated;
                });
            }
        });
    }

    deleteDanceClass(danceClass: DanceClassWithTeachersDto) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir supprimer le cours de ${danceClass.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.danceClassControllerService.deleteDanceClassById(danceClass.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.danceClassControllerService.findDanceClassesAsRole('DIRECTOR').subscribe(updated => {
                        this.danceClasses = updated;
                    });
                });
            }
        });
    }

    onSchoolChange(schoolId: number) {
        this.filteredDanceClasses = this.danceClasses.filter(danceClass => danceClass.school!.id === schoolId);
    }
}
