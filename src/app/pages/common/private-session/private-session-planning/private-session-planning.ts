import {Component, inject, input, linkedSignal, output, signal} from '@angular/core';
import {
    PrivateSessionClassDto,
    PrivateSessionClassInstanceControllerService,
    PrivateSessionClassInstanceDto,
    PrivateSessionDto,
    PrivateSessionOpeningHourDto
} from "sm-swagger-client";
import {
    CalendarDateFormatter,
    CalendarDatePipe,
    CalendarDayViewComponent,
    CalendarEvent,
    CalendarEventAction,
    CalendarEventTimesChangedEvent,
    CalendarMonthViewComponent,
    CalendarNextViewDirective,
    CalendarPreviousViewDirective,
    CalendarTodayDirective,
    CalendarView,
    CalendarWeekViewBeforeRenderEvent,
    CalendarWeekViewComponent,
    DateAdapter,
    provideCalendar
} from 'angular-calendar';
import {EventColor} from 'calendar-utils';
import {adapterFactory} from 'angular-calendar/date-adapters/date-fns';
import {Subject} from "rxjs";
import {NgClass} from "@angular/common";
import {addDays, addHours, endOfMonth, isSameDay, isSameMonth, startOfDay, subDays,} from 'date-fns';
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {SIZE_MD} from "@/services/referentiel-service";
import {Footer} from "@/pages/common/footer/footer";
import {ConfirmationService, MessageService} from "primeng/api";
import {addMinutes} from "date-fns/addMinutes";
import {CustomDateFormatter} from "@/services/custom-date-formatter";
import {
    EditPrivateSessionClassInstance
} from "@/pages/common/private-session/edit-private-session-class-instance/edit-private-session-class-instance";
import {ConfirmDialog} from "primeng/confirmdialog";
import {Toast} from "primeng/toast";

const colors: Record<string, EventColor> = {
    red: {
        primary: '#ad2121',
        secondary: '#FAE3E3',
    },
    blue: {
        primary: '#1e90ff',
        secondary: '#D1E8FF',
    },
    yellow: {
        primary: '#e3bc08',
        secondary: '#FDF1BA',
    },
};

const DAYS_OF_WEEK = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

@Component({
    selector: 'app-private-session-planning',
    // changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CalendarPreviousViewDirective, CalendarTodayDirective, CalendarNextViewDirective, CalendarMonthViewComponent, CalendarWeekViewComponent, CalendarDayViewComponent, CalendarDatePipe, NgClass, ConfirmDialog, Toast],
    providers: [
        provideCalendar(
            {provide: DateAdapter, useFactory: adapterFactory},
            {dateFormatter: {provide: CalendarDateFormatter, useClass: CustomDateFormatter}}
        ),
        DialogService,
        MessageService,
        ConfirmationService
    ],
    templateUrl: './private-session-planning.html',
    styleUrl: './private-session-planning.scss',
})
export class PrivateSessionPlanning {
    private dialogService = inject(DialogService);
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);
    private privateSessionClassInstanceControllerService = inject(PrivateSessionClassInstanceControllerService);

    privateSession = input.required<PrivateSessionDto>();
    privateSessionClassInstances = input.required<Array<PrivateSessionClassInstanceDto>>();
    privateSessionClasses = input.required<Array<PrivateSessionClassDto>>();

    events = linkedSignal(() => this.privateSessionClassInstances().map(classInstance => this.getCalendarEvent(classInstance)));

    refresh = output();

    minHour: number = 8;
    maxHour: number = 19;
    segmentDuration: number = 15;

    actions: CalendarEventAction[] = [
        {
            label: '<i class="pi pi-fw pi-pencil"></i>',
            a11yLabel: 'Edit',
            onClick: ({ event }: { event: CalendarEvent }): void => {
                this.handleEvent('Edited', event);
            },
        },
        {
            label: '<i class="pi pi-fw pi-trash"></i>',
            a11yLabel: 'Delete',
            onClick: ({ event }: { event: CalendarEvent }): void => {
                // this.events.set(this.events().filter((iEvent) => iEvent !== event));
                this.handleEvent('Deleted', event);
            },
        },
    ];

    view: CalendarView = CalendarView.Week;
    readonly CalendarView = CalendarView;
    viewDate = new Date();
    refreshCalendar = new Subject<void>();
    activeDayIsOpen: boolean = true;

    /**
     * En mode mois, ouverture ou fermeture d'une ligne pour un événement.
     * @param date
     * @param events
     */
    dayClicked({date, events}: {date: Date; events: CalendarEvent[]}): void {
        if (isSameMonth(date, this.viewDate)) {
            // this.activeDayIsOpen = !((isSameDay(this.viewDate, date) && this.activeDayIsOpen) || events.length === 0);
            const isClickingOpenDay = isSameDay(this.viewDate, date) && this.activeDayIsOpen;
            const hasEvents = events.length > 0;
            this.activeDayIsOpen = hasEvents && !isClickingOpenDay;
            this.viewDate = date;
        }
    }

    /**
     * L'utilisateur a fait glisser un événement.
     * @param event
     * @param newStart
     * @param newEnd
     */
    eventTimesChanged({event, newStart, newEnd}: CalendarEventTimesChangedEvent): void {
        this.events.update(oldEvents => oldEvents
            .map(oldEvent => oldEvent.id === event.id ? {...oldEvent, start: newStart, end: newEnd} : oldEvent));
        // this.handleEvent('Dropped or resized', event);

        const classInstance = this.privateSessionClassInstances().find(current => current.id === +event.id!);
        if (classInstance) {
            const result = new Date();
            result.setUTCFullYear(newStart.getFullYear());
            result.setUTCMonth(newStart.getMonth(), newStart.getDate());
            result.setUTCHours(newStart.getHours(), newStart.getMinutes());
            classInstance.date = result.toISOString();
            this.privateSessionClassInstanceControllerService.updatePrivateSessionClassInstance(classInstance).subscribe(() => {
                this.messageService.add({severity: 'success', summary: 'Modification', detail: 'La modification a été effectuée avec succès'});
                // this.refresh.emit();
            });
        }
    }

    handleEvent(action: string, calendarEvent: CalendarEvent): void {
        const classInstance = this.privateSessionClassInstances().find(current => current.id === +calendarEvent.id!);

        if (action === 'Deleted') {
            this.confirmationService.confirm({
                message: `Etes-vous sûr de vouloir supprimer ${classInstance?.privateSessionClass?.name} ?`,
                header: 'Suppression',
                icon: 'pi pi-exclamation-triangle',
                accept: () => {
                    this.privateSessionClassInstanceControllerService.deletePrivateSessionClassInstanceById(+calendarEvent.id!).subscribe(() => {
                        this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                        this.refresh.emit();
                    });
                }
            });
        } else {
            const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditPrivateSessionClassInstance, {
                header: 'Modification de cours',
                data: {
                    object: signal<PrivateSessionClassInstanceDto | undefined>(classInstance),
                    privateSession: signal<PrivateSessionDto>(this.privateSession()),
                    privateSessionClasses: signal<Array<PrivateSessionClassDto>>(this.privateSessionClasses()),
                    date: signal<Date>(calendarEvent.start),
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
                    this.messageService.add({severity: 'success', summary: 'Cours particulier', detail: 'Le cours particulier a été mis à jour avec succès'});
                    this.refresh.emit();
                }
            });
        }
    }

    setView(view: CalendarView) {
        this.view = view;
    }

    closeOpenMonthViewDay() {
        this.activeDayIsOpen = false;
    }

    /**
     * Transforme un bean cours privé en événement de calendrier.
     * @param classInstance
     */
    private getCalendarEvent(classInstance: PrivateSessionClassInstanceDto): CalendarEvent {
        const startDate = new Date(classInstance.date!);
        return {
            id: classInstance.id,
            start: startDate,
            end: new Date(startDate.getTime() + classInstance.privateSessionClass!.duration! * 60000),
            title: classInstance.privateSessionClass!.name!,
            color: {...colors['blue']},
            actions: this.actions,
            resizable: {
                beforeStart: false,
                afterEnd: false,
            },
            draggable: true,
        }
    }

    /**
     * Clic sur un créneau : ouverture de la popin de saisie du cours privé.
     * @param date
     * @param sourceEvent
     */
    hourSegmentClicked({date, sourceEvent}: {date: Date, sourceEvent: MouseEvent}): void {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditPrivateSessionClassInstance, {
            header: 'Nouveau cours',
            data: {
                object: signal<PrivateSessionClassInstanceDto | undefined>(undefined),
                privateSession: signal<PrivateSessionDto>(this.privateSession()),
                privateSessionClasses: signal<Array<PrivateSessionClassDto>>(this.privateSessionClasses()),
                date: signal<Date>(date),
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
                this.messageService.add({severity: 'success', summary: 'Cours particulier', detail: 'Le cours particulier a été créé avec succès'});
                this.refresh.emit();
            }
        });
    }

    private toMinutes(time: string): number {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    }

    /**
     * Colorie les créneaux qui sont dans les horaires d'ouverture.
     * @param renderEvent
     */
    beforeWeekViewRender(renderEvent: CalendarWeekViewBeforeRenderEvent) {
        if (this.privateSession()) {
            renderEvent.hourColumns.forEach((hourColumn) => {
                hourColumn.hours.forEach((hour) => {
                    hour.segments.forEach((segment) => {
                        if (this.inOpeningHours(segment.date)) {
                            segment.cssClass = 'bg-light-blue';
                        }
                    });
                });
            });
        }
    }

    /**
     * Indique si une date est dans les horaires d'ouverture.
     * @param date
     */
    private inOpeningHours(date: Date): boolean {
        const day = DAYS_OF_WEEK[date.getDay()];
        const endDate: Date = addMinutes(date, this.segmentDuration);

        const startTime = date.getHours() * 60 + date.getMinutes();
        const endTime = endDate.getHours() * 60 + endDate.getMinutes();

        return this.privateSession().openingHours!.some((openingHour: PrivateSessionOpeningHourDto) =>
            openingHour.dayOfWeek === day &&
            startTime >= this.toMinutes(openingHour.openingTime!) &&
            endTime <= this.toMinutes(openingHour.closingTime!)
        );
    }
}
