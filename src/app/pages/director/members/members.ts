import {Component, inject, signal} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {EditPerson} from "@/pages/common/person/edit-person/edit-person";
import {Subject} from "rxjs";
import {EditTab, SIZE_MD} from "@/services/referentiel-service";
import {HeaderPerson} from "@/pages/common/person/header-person/header-person";
import {Footer} from "@/pages/common/footer/footer";
import {Table, TableModule} from "primeng/table";
import {CommonModule} from "@angular/common";
import {ButtonModule} from "primeng/button";
import {InputTextModule} from "primeng/inputtext";
import {InputIconModule} from "primeng/inputicon";
import {ToastModule} from "primeng/toast";
import {ToolbarModule} from "primeng/toolbar";
import {DialogModule} from "primeng/dialog";
import {IconFieldModule} from "primeng/iconfield";
import {ConfirmDialogModule} from "primeng/confirmdialog";
import {PersonControllerService, PersonDetailDto, SchoolWithPricesDto} from "sm-swagger-client";

@Component({
    selector: 'app-members',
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
    templateUrl: './members.html',
    styleUrl: './members.scss',
    standalone: true
})
export class Members {
    route = inject(ActivatedRoute);
    personControllerService = inject(PersonControllerService);
    dialogService = inject(DialogService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    people: Array<PersonDetailDto> = this.route.snapshot.data['members'];
    schools: Array<SchoolWithPricesDto> = this.route.snapshot.data['schools'];

    onCreate() {
        const personDialogRef: DynamicDialogRef | null = this.dialogService.open(EditPerson, {
            data: {
                object: signal<PersonDetailDto | undefined>(undefined),
                schools: this.schools,
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false),
                tab: signal<EditTab>(EditTab.Infos),
                role: signal<string>('DIRECTOR')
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
                this.messageService.add({severity: 'success', summary: 'Ajout', detail: 'L\'ajout a été effectué avec succès'});
                this.personControllerService.findPeopleAsRole('DIRECTOR').subscribe(updated => {
                    this.people = updated;
                });
            }
        });
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    editPerson(person: PersonDetailDto) {
        const personDialogRef: DynamicDialogRef | null = this.dialogService.open(EditPerson, {
            data: {
                object: signal<PersonDetailDto | undefined>(person),
                schools: this.schools,
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false),
                tab: signal<EditTab>(EditTab.Infos),
                role: signal<string>('DIRECTOR')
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
                this.personControllerService.findPeopleAsRole('DIRECTOR').subscribe(updated => {
                    this.people = updated;
                });
            }
        });
    }

    deletePerson(person: PersonDetailDto) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir supprimer ${person.firstName} ${person.lastName} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                // this.personControllerService.deletePersonById(person.id!).subscribe(() => {
                //     this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                //     this.personControllerService.findPeopleByCriteria().subscribe(updated => {
                //         this.people = updated;
                //     });
                // });
            }
        });
    }
}
