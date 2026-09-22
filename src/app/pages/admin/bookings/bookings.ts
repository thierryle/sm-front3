import {Component, inject} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {SchoolWithBookingsDto} from "sm-swagger-client";
import {Card} from "primeng/card";
import {DatePipe} from "@angular/common";
import {EventPipe} from "@/pipes/event-pipe";
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {TabInfo} from "@/services/referentiel-service";
import {DanceClass2Pipe} from "@/pipes/dance-class2-pipe";

@Component({
    selector: 'app-bookings',
    imports: [
        Card,
        DanceClass2Pipe,
        DatePipe,
        EventPipe,
        Tab,
        TabList,
        TabPanel,
        TabPanels,
        Tabs
    ],
    templateUrl: './bookings.html',
    styleUrl: './bookings.scss',
    standalone: true
})
export class Bookings {
    route = inject(ActivatedRoute);

    tabsInfos: TabInfo[][] = [];

    // Resolver
    bookings: Array<SchoolWithBookingsDto> = this.route.snapshot.data['bookings'];

    constructor() {
        let index: number = 0;
        this.bookings.forEach(schoolWithBookings => {
            this.tabsInfos.push([]);
            if (schoolWithBookings.classInstances && schoolWithBookings.classInstances.length > 0) {
                this.tabsInfos[index].push({
                    code: 'CLASS_INSTANCE',
                    title: 'Cours réguliers',
                    index: 0
                });
            }
            if (schoolWithBookings.events && schoolWithBookings.events.length > 0) {
                this.tabsInfos[index].push({
                    code: 'EVENT',
                    title: 'Evénements',
                    index: this.tabsInfos[index].length
                });
            }
            index++;
        });
    }
}
