import {Component, computed, effect, inject, input, linkedSignal, signal} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {
    EventControllerService,
    EventWithTeachersDto,
    IdDto,
    PersonDetailDto,
    SchoolWithPricesDto
} from "sm-swagger-client";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {Subject} from "rxjs";
import {EditTab, SIZE_LG, SIZE_MD} from "@/services/referentiel-service";
import {Footer} from "@/pages/common/footer/footer";
import {Table, TableModule} from "primeng/table";
import {HeaderEvent} from "@/pages/common/event/header-event/header-event";
import {Button} from "primeng/button";
import {ConfirmDialog} from "primeng/confirmdialog";
import {IconField} from "primeng/iconfield";
import {InputIcon} from "primeng/inputicon";
import {InputText} from "primeng/inputtext";
import {Toast} from "primeng/toast";
import {Toolbar} from "primeng/toolbar";
import {DatePipe} from "@angular/common";
import {EditEvent} from "@/pages/common/event/edit-event/edit-event";
import {DialogModule} from "primeng/dialog";
import {EventRegistrations} from "@/pages/common/event/event-registrations/event-registrations";
import {RadioButton} from "primeng/radiobutton";
import {FormsModule} from "@angular/forms";
import {BaseList2} from "@/pages/common/base-list2";
import {Select} from "primeng/select";
import {EventPipe} from "@/pipes/event-pipe";

@Component({
    selector: 'app-events',
    imports: [
        Button,
        ConfirmDialog,
        IconField,
        InputIcon,
        InputText,
        TableModule,
        Toast,
        Toolbar,
        DatePipe,
        DialogModule,
        RadioButton,
        FormsModule,
        Select,
        EventPipe
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './events.html',
    standalone: true,
    styleUrl: './events.scss'
})
export class Events extends BaseList2<EventWithTeachersDto> {
    eventControllerService = inject(EventControllerService);

    // Resolver
    readonly schools = input.required<Array<SchoolWithPricesDto>>();
    selectedSchool = linkedSignal<SchoolWithPricesDto | undefined>(() => this.schools().length > 0 ? this.schools()[0] : undefined);

    filteredEvents = computed(() => this.filterEvents(this.objects(), this.selectedSchool()));
    period = signal<string>('FUTURE');

    constructor() {
        super();

        effect(() => {
            this.refresh(this.period());
        });
    }

    onCreate() {
        const eventDialogRef: DynamicDialogRef | null = this.dialogService.open(EditEvent, {
            data: {
                object: signal<EventWithTeachersDto | undefined>(undefined),
                schools: this.schools,
                school: this.selectedSchool,
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false),
                tab: signal<EditTab>(EditTab.Infos)
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                header: HeaderEvent,
                footer: Footer
            }
        });

        eventDialogRef?.onClose.subscribe((updated: boolean) => {
            if (updated) {
                this.messageService.add({severity: 'success', summary: 'Ajout', detail: 'L\'ajout a été effectué avec succès'});
                this.refresh(this.period());
            }
        });
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    onEdit(eventId: number) {
        this.eventControllerService.findEventByIdWithTeachers(eventId).subscribe((result: EventWithTeachersDto) => {
            const eventDialogRef: DynamicDialogRef | null = this.dialogService.open(EditEvent, {
                data: {
                    object: signal<EventWithTeachersDto | undefined>(result),
                    schools: this.schools,
                    school: this.selectedSchool,
                    submit: new Subject<boolean>(),
                    valid: signal<boolean>(false),
                    tab: signal<EditTab>(EditTab.Infos)
                },
                focusOnShow: false,
                width: SIZE_MD,
                templates: {
                    header: HeaderEvent,
                    footer: Footer
                }
            });

            eventDialogRef?.onClose.subscribe((updated: boolean) => {
                if (updated) {
                    this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La mise à jour a été effectuée avec succès'});
                    this.eventControllerService.findEventsAsRole('DIRECTOR').subscribe(updated => {
                        this.refresh(this.period());
                    });
                }
            });
        });
    }

    onDelete(event: EventWithTeachersDto) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir supprimer ${event.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.eventControllerService.deleteEventById(event.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.refresh(this.period());
                });
            }
        });
    }

    onViewRegistrations(event: EventWithTeachersDto) {
        this.dialogService.open(EventRegistrations, {
            header: `Réservations de l'événement ${event.name}`,
            data: {
                object: signal<EventWithTeachersDto>(event)
            },
            focusOnShow: false,
            width: SIZE_LG,
            closable: true
        });
    }

    onClone(event: EventWithTeachersDto) {
        this.eventControllerService.copyEvent(event.id!).subscribe((idDto: IdDto) => {
            this.onEdit(idDto.id!);
        });
    }

    private filterEvents(events: Array<EventWithTeachersDto>, school: SchoolWithPricesDto | undefined): Array<EventWithTeachersDto> {
        if (!events || !school) {
            return [];
        }
        return events.filter(event => event.school!.id === school.id);
    }

    private refresh(period: string) {
        this.eventControllerService.findEventsAsRole('DIRECTOR', period === 'PAST').subscribe(updated => {
            this.objects.set(updated);
        });
    }
}
