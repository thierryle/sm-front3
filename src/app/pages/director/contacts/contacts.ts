import {Component, computed, effect, inject, input, signal} from '@angular/core';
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
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {Select} from "primeng/select";
import {BaseList2} from "@/pages/common/base-list2";
import {PersonPipe} from "@/pipes/person-pipe";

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
        Toolbar,
        ReactiveFormsModule,
        Select,
        FormsModule,
        PersonPipe
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './contacts.html',
    styleUrl: './contacts.scss',
    standalone: true
})
export class Contacts extends BaseList2<PersonDetailDto> {
    personControllerService = inject(PersonControllerService);

    readonly schools = input<Array<SchoolWithPricesDto>>();
    // schools = signal<Array<SchoolWithPricesDto>>(this.route.snapshot.data['schools']);

    selectedSchool = signal<SchoolWithPricesDto | undefined>(undefined);
    filteredContacts = computed(() => this.filterContacts(this.objects(), this.selectedSchool()));

    constructor() {
        super();
        effect(() => {
            this.selectedSchool.set(this.schools() && this.schools()!.length > 0 ? this.schools()![0] : undefined);
        });
    }

    onCreate() {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditContact, {
            header: 'Nouveau contact',
            data: {
                object: signal<PersonDetailDto | undefined>(undefined),
                school: signal<SchoolWithPricesDto | undefined>(this.selectedSchool()),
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
                school: signal<SchoolWithPricesDto | undefined>(this.selectedSchool()),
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
            message: `Etes-vous sûr de vouloir supprimer ${person.firstName} ${person.lastName} de l'école ${this.selectedSchool()!.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.personControllerService.deleteSchool(person.id!, this.selectedSchool()!.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.refresh();
                });
            }
        });
    }

    private hasSchool(person: PersonDetailDto, schoolId: number): boolean {
        return person.schoolRelations?.some(schoolRelation => schoolRelation.school!.id === schoolId) || false;
    }

    private filterContacts(people: Array<PersonDetailDto>, school: SchoolWithPricesDto | undefined): Array<PersonDetailDto> {
        if (!school) {
            return [];
        }
        return people.filter(person => this.hasSchool(person, school.id!));
    }

    private refresh() {
        this.personControllerService.findContactsAsRole('DIRECTOR').subscribe(updated => {
            this.objects.set(updated);
        });
    }
}
