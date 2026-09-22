import {Component, computed, effect, inject, input, linkedSignal, signal} from '@angular/core';
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {EditPerson} from "@/pages/common/person/edit-person/edit-person";
import {Subject} from "rxjs";
import {CodeLabel, EditTab, SIZE_MD} from "@/services/referentiel-service";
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
import {PersonControllerService, PersonDetailDto, SchoolWithPricesDto, PriceDto} from "sm-swagger-client";
import {Select} from "primeng/select";
import {FormsModule} from "@angular/forms";
import {BaseList2} from "@/pages/common/base-list2";
import {DirectorPersonStats} from "@/pages/common/person/director-person-stats/director-person-stats";
import SubscriptionTypeEnum = PriceDto.SubscriptionTypeEnum;
import {InputGroup} from "primeng/inputgroup";
import {InputGroupAddon} from "primeng/inputgroupaddon";
import {PersonPipe} from "@/pipes/person-pipe";
import {SendMail} from "@/pages/common/send-mail/send-mail";
import {HttpResponse} from "@angular/common/http";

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
        ConfirmDialogModule,
        Select,
        FormsModule,
        InputGroup,
        InputGroupAddon,
        PersonPipe
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './members.html',
    styleUrl: './members.scss',
    standalone: true
})
export class Members extends BaseList2<PersonDetailDto> {
    personControllerService = inject(PersonControllerService);

    // Resolver
    // schools: Array<SchoolWithPricesDto> = this.route.snapshot.data['schools'];
    readonly schools = input.required<Array<SchoolWithPricesDto>>();
    selectedSchool = linkedSignal<SchoolWithPricesDto | undefined>(() => this.schools().length > 0 ? this.schools()[0] : undefined);

    // selectedSchool = signal<SchoolWithPricesDto | undefined>(undefined);
    filteredMembers = computed(() => this.filterMembers(this.objects(), this.selectedSchool(), this.selectedActivity(), this.nbInactivityDays()));
    hasCard = computed(() => this.schoolHasCard(this.selectedSchool()));

    selectedActivity = signal<string>('ALL');
    nbInactivityDays = signal<number>(90);

    // selectedMembers: PersonDetailDto[] = [];
    selectedMembers = signal<PersonDetailDto[]>([]);
    hasSelected = computed(() => this.selectedMembers().length > 0);
    // selectedIds = computed(() => this.selectedMembers().map(member => member.id!));

    activities: CodeLabel[] = [
        {code: 'ALL', label: 'Tous les élèves'},
        {code: 'ACTIVE', label: 'Elèves actifs dans les'},
        {code: 'INACTIVE', label: 'Elèves inactifs depuis'}
    ]

    onCreate() {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditPerson, {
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
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditPerson, {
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

    onStats(person: PersonDetailDto) {
        this.dialogService.open(DirectorPersonStats, {
            header: `Statistiques de ${person.firstName} ${person.lastName}`,
            data: {
                object: signal<PersonDetailDto>(person),
            },
            focusOnShow: false,
            width: SIZE_MD,
            closable: true
        });
    }

    onSendMail() {
        // const emails: Array<string> = this.filteredMembers().filter(member => member.email).map(member => member.email!);
        if (this.selectedMembers().length > 0) {
            const emails: Array<string> = this.selectedMembers().filter(member => member.email).map(member => member.email!);
            const dialogRef: DynamicDialogRef | null = this.dialogService.open(SendMail, {
                data: {
                    object: signal<Array<string> | undefined>(emails),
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
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Envoi',
                        detail: 'Le mail a été envoyé avec succès'
                    });
                }
            });
        }
    }

    onBulkDelete() {
        if (this.selectedMembers().length > 0) {
            this.confirmationService.confirm({
                message: `Etes-vous sûr de vouloir supprimer les personnes sélectionnées de l'école ${this.selectedSchool()!.name} ?`,
                header: 'Suppression',
                icon: 'pi pi-exclamation-triangle',
                accept: () => {
                    this.personControllerService.deleteSchoolByIds(this.selectedSchool()!.id!, {ids: this.selectedMembers().map(member => member.id!)}).subscribe(() => {
                        this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                        this.refresh();
                    });
                }
            });
        }
    }

    onExport() {
        if (this.selectedMembers().length > 0) {
            this.personControllerService.exportByIds({ids: this.selectedMembers().map(member => member.id!)}, 'response', false, {httpHeaderAccept: 'application/octet-stream'}).subscribe((response: HttpResponse<Blob>) => {
                const blob = response.body as Blob;
                const url = window.URL.createObjectURL(blob!);
                const a = document.createElement('a');
                a.href = url;
                a.download = this.extractFilename(response.headers.get('content-disposition')) || 'export.xlsx';
                a.click();
                window.URL.revokeObjectURL(url);
            });
        }
        // this.personControllerService.exportPeopleFromSchools([this.selectedSchool()!.id!], 'response', false, {httpHeaderAccept: 'application/octet-stream' as any}).subscribe((response) => {
        //     const blob = (response as unknown as HttpResponse<Blob>).body;
        //     // utiliser le blob : téléchargement, saveAs, etc.
        //     const url = window.URL.createObjectURL(blob!);
        //     const a = document.createElement('a');
        //     a.href = url;
        //     a.download = this.extractFilename(response.headers.get('content-disposition')) || 'export.xlsx';
        //     a.click();
        //     window.URL.revokeObjectURL(url);
        // });
    }

    private extractFilename(contentDisposition: string | null): string | null {
        if (!contentDisposition) {
            return null;
        }
        const match = contentDisposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/);
        return match ? decodeURIComponent(match[1]) : null;
    }

    private refresh() {
        this.personControllerService.findPeopleAsRole('DIRECTOR').subscribe(updated => {
            this.objects.set(updated);
        });
    }

    private hasSchool(person: PersonDetailDto, schoolId: number): boolean {
        return person.schoolRelations?.some(schoolRelation => schoolRelation.school!.id === schoolId) || false;
    }

    private filterMembers(people: Array<PersonDetailDto>, school: SchoolWithPricesDto | undefined, activity: string, nbInactivityDays: number): Array<PersonDetailDto> {
        if (!school) {
            return [];
        }
        let filtered = people.filter(person => this.hasSchool(person, school.id!))
        if (activity === 'ACTIVE') {
            filtered = filtered.filter(person => !person.nbDays || person.nbDays <= nbInactivityDays);
        } else if (activity === 'INACTIVE') {
            filtered = filtered.filter(person => person.nbDays && person.nbDays > nbInactivityDays);
        }
        return filtered;
    }

    private schoolHasCard(school: SchoolWithPricesDto | undefined): boolean {
        if (!school) {
            return false;
        }
        return school.prices!.some(price => price.subscriptionType === SubscriptionTypeEnum.Number || price.subscriptionType === SubscriptionTypeEnum.NumberOnline);
    }
}
