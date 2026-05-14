import {Component, inject, signal} from '@angular/core';
import {CommonModule} from "@angular/common";
import {Table, TableModule} from "primeng/table";
import {ButtonModule} from "primeng/button";
import {InputTextModule} from "primeng/inputtext";
import {InputIconModule} from "primeng/inputicon";
import {ToastModule} from "primeng/toast";
import {DialogModule} from "primeng/dialog";
import {ConfirmDialogModule} from "primeng/confirmdialog";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {ActivatedRoute} from "@angular/router";
import {SchoolControllerService, SchoolDetailDto} from "sm-swagger-client";
import {IconField} from "primeng/iconfield";
import {Toolbar} from "primeng/toolbar";
import {SchoolWithPricesAndClosedDatesDto} from "sm-swagger-client";
import {EditSchool} from "@/pages/common/school/edit-school/edit-school";
import {Subject} from "rxjs";
import {EditTab, SIZE_MD} from "@/services/referentiel-service";
import {HeaderSchool} from "@/pages/common/school/header-school/header-school";
import {Footer} from "@/pages/common/footer/footer";

@Component({
    selector: 'app-schools',
    imports: [
        CommonModule,
        TableModule,
        ButtonModule,
        InputTextModule,
        InputIconModule,
        ToastModule,
        DialogModule,
        ConfirmDialogModule,
        IconField,
        Toolbar
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './schools.html',
    standalone: true,
    styleUrl: './schools.scss'
})
export class Schools {
    route = inject(ActivatedRoute);
    schoolControllerService = inject(SchoolControllerService);
    dialogService = inject(DialogService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    schools: Array<SchoolDetailDto> = this.route.snapshot.data['schools'];

    onCreate() {
        const schoolDialogRef: DynamicDialogRef | null = this.dialogService.open(EditSchool, {
            data: {
                object: signal<SchoolWithPricesAndClosedDatesDto | undefined>(undefined),
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false),
                tab: signal<EditTab>(EditTab.Infos),
                role: signal<string>('ADMIN')
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                header: HeaderSchool,
                footer: Footer
            }
        });

        schoolDialogRef?.onClose.subscribe((updated: boolean) => {
            if (updated) {
                this.messageService.add({severity: 'success', summary: 'Ajout', detail: 'L\'ajout a été effectué avec succès'});
                this.schoolControllerService.findSchools().subscribe(updated => {
                    this.schools = updated;
                });
            }
        });
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    editSchool(school: SchoolDetailDto) {
        this.schoolControllerService.findSchoolById(school.id!).subscribe((result: SchoolWithPricesAndClosedDatesDto) => {
            const schoolDialogRef: DynamicDialogRef | null = this.dialogService.open(EditSchool, {
                data: {
                    object: signal<SchoolWithPricesAndClosedDatesDto | undefined>(result),
                    submit: new Subject<boolean>(),
                    valid: signal<boolean>(false),
                    tab: signal<EditTab>(EditTab.Infos),
                    role: signal<string>('ADMIN')
                },
                focusOnShow: false,
                width: SIZE_MD,
                templates: {
                    header: HeaderSchool,
                    footer: Footer
                }
            });

            schoolDialogRef?.onClose.subscribe((updated: boolean) => {
                if (updated) {
                    this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La mise à jour a été effectuée avec succès'});
                    this.schoolControllerService.findSchools().subscribe(updated => {
                        this.schools = updated;
                    });
                }
            });
        });
    }

    deleteSchool(school: SchoolDetailDto) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir supprimer ${school.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.schoolControllerService.deleteSchoolById(school.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.schoolControllerService.findSchools().subscribe(updated => {
                        this.schools = updated;
                    });
                });
            }
        });
    }
}
