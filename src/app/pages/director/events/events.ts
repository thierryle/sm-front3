import {Component, inject, signal} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {EventControllerService, EventWithTeachersDto, SchoolWithPricesDto} from "sm-swagger-client";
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
        DialogModule
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './events.html',
    standalone: true,
    styleUrl: './events.scss'
})
export class Events {
    route = inject(ActivatedRoute);
    eventControllerService = inject(EventControllerService);
    dialogService = inject(DialogService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    // Resolvers
    events: Array<EventWithTeachersDto> = this.route.snapshot.data['events'];
    schools: Array<SchoolWithPricesDto> = this.route.snapshot.data['schools'];

    onCreate() {
        const eventDialogRef: DynamicDialogRef | null = this.dialogService.open(EditEvent, {
            data: {
                object: signal<EventWithTeachersDto | undefined>(undefined),
                schools: this.schools,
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
                this.eventControllerService.findEventsAsRole('DIRECTOR').subscribe(updated => {
                    this.events = updated;
                });
            }
        });
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    onEditEvent(event: EventWithTeachersDto) {
        this.eventControllerService.findEventByIdWithTeachers(event.id!).subscribe((result: EventWithTeachersDto) => {
            const eventDialogRef: DynamicDialogRef | null = this.dialogService.open(EditEvent, {
                data: {
                    object: signal<EventWithTeachersDto | undefined>(result),
                    schools: this.schools,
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
                        this.events = updated;
                    });
                }
            });
        });
    }

    onDeleteEvent(event: EventWithTeachersDto) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir supprimer ${event.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.eventControllerService.deleteEventById(event.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.eventControllerService.findEventsAsRole('DIRECTOR').subscribe(updated => {
                        this.events = updated;
                    });
                });
            }
        });
    }

    onViewRegistrations(event: EventWithTeachersDto) {
        const eventDialogRef: DynamicDialogRef | null = this.dialogService.open(EventRegistrations, {
            header: `Réservations de l'événement ${event.name}`,
            data: {
                object: signal<EventWithTeachersDto>(event),
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false)
            },
            focusOnShow: false,
            width: SIZE_LG,
            closable: true
        });
    }
}
