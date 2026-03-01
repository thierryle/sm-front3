import {Component, inject} from '@angular/core';
import {EventWithTeachersDto} from "sm-swagger-client";
import {ActivatedRoute} from "@angular/router";
import {EventPlanning} from "@/pages/common/event-planning/event-planning";
import {Tab, TabList, TabPanel, TabPanels, Tabs} from "primeng/tabs";
import {CardModule} from "primeng/card";

@Component({
    selector: 'app-planning',
    imports: [
        EventPlanning,
        Tab,
        TabList,
        TabPanel,
        TabPanels,
        Tabs,
        CardModule
    ],
    templateUrl: './planning.html',
    standalone: true,
    styleUrl: './planning.scss'
})
export class Planning {
    route = inject(ActivatedRoute);
    events: Array<EventWithTeachersDto> = this.route.snapshot.data['events'];

}
