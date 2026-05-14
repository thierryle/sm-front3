import {Component, computed, inject, WritableSignal} from '@angular/core';
import {Avatar} from "primeng/avatar";
import {Toolbar} from "primeng/toolbar";
import {Button} from "primeng/button";
import {DynamicDialogConfig} from "primeng/dynamicdialog";
import {EditTab} from "@/services/referentiel-service";
import {SchoolWithPricesAndClosedDatesDto} from "sm-swagger-client";

@Component({
    selector: 'app-header-school',
    imports: [
        Avatar,
        Toolbar,
        Button
    ],
    templateUrl: './header-school.html',
    standalone: true,
    styleUrl: './header-school.scss'
})
export class HeaderSchool {
    dialogConfig = inject(DynamicDialogConfig);

    editTab: typeof EditTab = EditTab;

    tab: WritableSignal<EditTab> = this.dialogConfig.data.tab;
    school: WritableSignal<SchoolWithPricesAndClosedDatesDto | undefined> = this.dialogConfig.data.object;
    role: WritableSignal<string | undefined> = this.dialogConfig.data.role;
    imageData = computed(() => this.school()?.thumbnail ? 'data:image/png;base64,' + this.school()!.thumbnail!.data : undefined);
    initial = computed(() => this.school()?.name?.at(0) || '');
    name = computed(() => this.school()?.name || '');

    onTabSelect(tab: EditTab) {
        this.tab.set(tab);
    }
}
