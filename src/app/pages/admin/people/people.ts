import {Component, effect, inject, input, linkedSignal, signal} from '@angular/core';
import {ButtonModule} from "primeng/button";
import {ConfirmDialogModule} from "primeng/confirmdialog";
import {CommonModule} from "@angular/common";
import {IconFieldModule} from "primeng/iconfield";
import {Table, TableModule} from "primeng/table";
import {ToolbarModule} from "primeng/toolbar";
import {PersonControllerService, PersonDetailDto, PersonDto, SchoolWithPricesDto} from "sm-swagger-client";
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
import {PersonStats} from "@/pages/common/person/person-stats/person-stats";
import {SecurityService} from "@/security/security-service";
import {Select} from "primeng/select";
import {FormsModule} from "@angular/forms";
import {BaseList2} from "@/pages/common/base-list2";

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
        ConfirmDialogModule,
        Select,
        FormsModule
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './people.html',
    standalone: true,
    styleUrl: './people.scss'
})
export class People extends BaseList2<PersonDto> {
    private personControllerService = inject(PersonControllerService);
    private securityService = inject(SecurityService);

    // schools: Array<SchoolDetailDto> = this.route.snapshot.data['schools'];
    // readonly schools = input.required<Array<SchoolWithPricesDto>>();
    override selectedSchool = signal<SchoolWithPricesDto | undefined>(undefined);

    constructor() {
        super();

        effect(() => {
            if (this.selectedSchool()) {
                this.personControllerService.findPeopleBySchoolsIds([this.selectedSchool()!.id!]).subscribe((people: Array<PersonDetailDto>) => {
                    this.objects.set(people);
                });
            } else {
                // Si aucune école n'est sélectionnée, on récupère tous les élèves
                this.personControllerService.findPeopleByCriteria().subscribe((people: Array<PersonDto>) => {
                    this.objects.set(people);
                });
            }
        });
    }

    onCreate() {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditPerson, {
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

    onEdit(person: PersonDto) {
        this.personControllerService.findPersonById(person.id!).subscribe((result: PersonDetailDto) => {
            const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditPerson, {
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

            dialogRef?.onClose.subscribe((updated: boolean) => {
                if (updated) {
                    this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La mise à jour a été effectuée avec succès'});
                    this.refresh();
                }
            });
        });
    }

    onDelete(person: PersonDto) {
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

    onStats(person: PersonDto) {
        this.dialogService.open(PersonStats, {
            header: `Statistiques de ${person.firstName} ${person.lastName}`,
            data: {
                object: signal<PersonDto>(person)
            },
            focusOnShow: false,
            width: SIZE_MD,
            closable: true
        });
    }

    onViewAs(person: PersonDto) {
        this.securityService.viewAs(person.id!).subscribe(() => {
           console.log('viewAs OK');
        });
    }

    private refresh() {
        this.personControllerService.findPeopleByCriteria().subscribe(updated => {
            this.objects.set(updated);
        });
    }
}
