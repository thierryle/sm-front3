import {Component, inject, signal} from '@angular/core';
import {BaseList} from "@/pages/common/base-list";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";
import {SIZE_MD} from "@/services/referentiel-service";
import {Footer} from "@/pages/common/footer/footer";
import {Table, TableModule} from "primeng/table";
import {PersonControllerService, PersonDetailDto, SchoolWithPricesDto} from "sm-swagger-client";
import {EditContact} from "@/pages/common/person/edit-contact/edit-contact";
import {Button} from "primeng/button";
import {ConfirmDialog} from "primeng/confirmdialog";
import {IconField} from "primeng/iconfield";
import {InputIcon} from "primeng/inputicon";
import {InputText} from "primeng/inputtext";
import {Toast} from "primeng/toast";
import {Toolbar} from "primeng/toolbar";
import {ConfirmationService, MessageService} from "primeng/api";

@Component({
    selector: 'app-contacts',
    imports: [
        Button,
        ConfirmDialog,
        IconField,
        InputIcon,
        InputText,
        TableModule,
        Toast,
        Toolbar
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './contacts.html',
    styleUrl: './contacts.scss',
    standalone: true
})
export class Contacts extends BaseList<PersonDetailDto> {
    personControllerService = inject(PersonControllerService);

    schools: Array<SchoolWithPricesDto> = this.route.snapshot.data['schools'];

    onCreate() {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditContact, {
            header: 'Nouveau contact',
            data: {
                object: signal<PersonDetailDto | undefined>(undefined),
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

        dialogRef?.onClose.subscribe((updated: boolean) => {
            if (updated) {
                this.messageService.add({severity: 'success', summary: 'Ajout', detail: 'L\'ajout a été effectué avec succès'});
                this.refresh();
            }
        });
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    onEdit(person: PersonDetailDto) {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditContact, {
            header: 'Modification',
            data: {
                object: signal<PersonDetailDto | undefined>(person),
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

        dialogRef?.onClose.subscribe((updated: boolean) => {
            if (updated) {
                this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La mise à jour a été effectuée avec succès'});
                this.refresh();
            }
        });
    }

    onDelete(person: PersonDetailDto) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir supprimer ${person.firstName} ${person.lastName} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.personControllerService.deletePersonById(person.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.refresh();
                });
            }
        });
    }

    private refresh() {
        this.personControllerService.findPeopleByCriteria().subscribe(updated => {
            this.objects = updated;
        });
    }
}
