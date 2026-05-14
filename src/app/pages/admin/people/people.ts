import {Component, inject, signal} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ButtonModule} from "primeng/button";
import {ConfirmDialogModule} from "primeng/confirmdialog";
import {CommonModule} from "@angular/common";
import {IconFieldModule} from "primeng/iconfield";
import {Table, TableModule} from "primeng/table";
import {ToolbarModule} from "primeng/toolbar";
import {PersonControllerService, PersonDetailDto, PersonDto, SchoolDetailDto} from "sm-swagger-client";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {HeaderPerson} from "@/pages/common/person/header-person/header-person";
import {EditPerson} from "@/pages/common/person/edit-person/edit-person";
import {ConfirmationService, MessageService} from "primeng/api";
import {ToastModule} from "primeng/toast";
import {Subject} from "rxjs";
import {Footer} from "@/pages/common/footer/footer";
import {EditTab, SIZE_MD} from "@/services/referentiel-service";
import {DialogModule} from "primeng/dialog";
import {InputTextModule} from "primeng/inputtext";
import {InputIconModule} from "primeng/inputicon";

@Component({
    selector: 'app-people',
    imports: [
        CommonModule,
        TableModule,
        ButtonModule,
        InputTextModule,
        InputIconModule,
        ToastModule,
        ToolbarModule,
        DialogModule,
        IconFieldModule,
        ConfirmDialogModule
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './people.html',
    standalone: true,
    styleUrl: './people.scss'
})
export class People {
    route = inject(ActivatedRoute);
    personControllerService = inject(PersonControllerService);
    dialogService = inject(DialogService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    people: Array<PersonDto> = this.route.snapshot.data['people'];
    schools: Array<SchoolDetailDto> = this.route.snapshot.data['schools'];

    onCreate() {
        const personDialogRef: DynamicDialogRef | null = this.dialogService.open(EditPerson, {
            data: {
                object: signal<PersonDetailDto | undefined>(undefined),
                schools: this.schools,
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false),
                tab: signal<EditTab>(EditTab.Infos),
                role: signal<string>('ADMIN')
            },
            focusOnShow: false,
            width: SIZE_MD,
            // contentStyle: {overflow: 'auto'},
            // baseZIndex: 10000,
            // maximizable: true,
            templates: {
                header: HeaderPerson,
                footer: Footer
            }
        });

        personDialogRef?.onClose.subscribe((updated: boolean) => {
            if (updated) {
                this.messageService.add({severity: 'success', summary: 'Ajout', detail: 'L\'ajout a été effectué avec succès'});
                this.personControllerService.findPeopleByCriteria().subscribe(updated => {
                    this.people = updated;
                });
            }
        });
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    editPerson(person: PersonDto) {
        this.personControllerService.findPersonById(person.id!).subscribe((result: PersonDetailDto) => {
            const personDialogRef: DynamicDialogRef | null = this.dialogService.open(EditPerson, {
                data: {
                    object: signal<PersonDetailDto | undefined>(result),
                    schools: this.schools,
                    submit: new Subject<boolean>(),
                    valid: signal<boolean>(false),
                    tab: signal<EditTab>(EditTab.Infos),
                    role: signal<string>('ADMIN')
                },
                focusOnShow: false,
                width: SIZE_MD,
                templates: {
                    header: HeaderPerson,
                    footer: Footer
                }
            });

            personDialogRef?.onClose.subscribe((updated: boolean) => {
                if (updated) {
                    this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La mise à jour a été effectuée avec succès'});
                    this.personControllerService.findPeopleByCriteria().subscribe(updated => {
                        this.people = updated;
                    });
                }
            });
        });
    }

    deletePerson(person: PersonDto) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir supprimer ${person.firstName} ${person.lastName} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.personControllerService.deletePersonById(person.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.personControllerService.findPeopleByCriteria().subscribe(updated => {
                        this.people = updated;
                    });
                });
            }
        });
    }
}
