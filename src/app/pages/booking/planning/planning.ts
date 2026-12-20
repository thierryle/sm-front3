import {Component, computed, inject, input, OnInit, signal} from '@angular/core';
import {
    DanceClassWithTeachersDto,
    EventWithTeachersDto,
    PersonDto,
    PriceDto,
    PrivateSessionWithTeacherAndClassesDto,
    SchoolWithPricesAndClosedDatesDto
} from "sm-swagger-client";
import {RouterLink} from "@angular/router";
import {EventPlanning} from "@/pages/common/event/event-planning/event-planning";
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {CardModule} from "primeng/card";
import {DanceClassPlanning} from "@/pages/common/dance-class/dance-class-planning/dance-class-planning";
import {UserPrincipal} from "@/security/user-principal";
import {TabInfo} from "@/services/referentiel-service";
import {AnnualPlanning} from "@/pages/common/dance-class/annual-planning/annual-planning";
import {Pack} from "@/pages/common/pack/pack";
import {EventService} from "@/services/event.service";
import {PersonPipe} from "@/pipes/person-pipe";
import {Select} from "primeng/select";
import {FormsModule} from "@angular/forms";
import {PrivateSessionBooking} from "@/pages/common/private-session/private-session-booking/private-session-booking";
import SubscriptionTypeEnum = PriceDto.SubscriptionTypeEnum;

@Component({
    selector: 'app-planning',
    imports: [
        EventPlanning,
        Tab,
        TabList,
        TabPanel,
        TabPanels,
        Tabs,
        CardModule,
        DanceClassPlanning,
        AnnualPlanning,
        RouterLink,
        Pack,
        PersonPipe,
        Select,
        FormsModule,
        PrivateSessionBooking
    ],
    templateUrl: './planning.html',
    standalone: true,
    styleUrl: './planning.scss'
})
export class Planning implements OnInit {
    private eventService = inject(EventService);

    // Resolvers parents
    school = input.required<SchoolWithPricesAndClosedDatesDto>();
    user = input.required<UserPrincipal | null>();

    // Resolvers
    danceClasses = input.required<Array<DanceClassWithTeachersDto>>();
    events = input.required<Array<EventWithTeachersDto>>();
    nbDaysLeft = input.required<number>();
    privateSessions = input.required<Array<PrivateSessionWithTeacherAndClassesDto>>();

    // Search parameters
    tab = input<string | undefined>(undefined);

    hasRegistrationOnlyPrices = computed(() => this.school().prices?.some(price => price.subscriptionType === SubscriptionTypeEnum.RegistrationOnly) || false);
    teachers = computed(() => this.eventService.extractTeachers(this.events()));
    selectedTeacher = signal<PersonDto | null>(null);
    tabsInfos: TabInfo[] = [];
    tabIndex: string = '0';

    filteredEvents = computed(() => this.events().filter(event => this.selectedTeacher() === null || event.teachers?.some(teacher => teacher.id === this.selectedTeacher()!.id)));

    ngOnInit(): void {
        if (this.danceClasses() && this.danceClasses().length > 0) {
            if (this.school().prices?.some(price => price.subscriptionType === SubscriptionTypeEnum.Number || price.subscriptionType === SubscriptionTypeEnum.NumberOnline)) {
                // Cours à l'unité
                this.tabsInfos.push({
                    code: 'CLASS',
                    title: 'Cours à l\'unité',
                    index: 0
                });
            }
            if (this.school().prices?.some(price => price.subscriptionType === SubscriptionTypeEnum.Annual)) {
                // Cours à l'année
                this.tabsInfos.push({
                    code: 'ANNUAL',
                    title: 'Cours à l\'année',
                    index: this.tabsInfos.length
                });
            }
        }
        if (this.events() && this.events().length > 0) {
            // Evénements
            this.tabsInfos.push({
                code: 'EVENT',
                title: 'Evénements',
                index: this.tabsInfos.length
            });
        }
        if (this.school().prices?.some(price => price.subscriptionType === SubscriptionTypeEnum.NumberPrivate)) {
            // Packs
            this.tabsInfos.push({
                code: 'PACK',
                title: 'Packs',
                index: this.tabsInfos.length
            });
        }
        if (this.privateSessions() && this.privateSessions().length > 0) {
            // Cours particuliers
            this.tabsInfos.push({
                code: 'PRIVATE',
                title: 'Cours particuliers',
                index: this.tabsInfos.length
            });
        }
        if (this.tab()) {
            const tabInfo: TabInfo | undefined = this.tabsInfos.find(tabInfo => tabInfo.code === this.tab());
            if (tabInfo) {
                this.tabIndex = tabInfo.index.toString();
            }
        }
    }
}
