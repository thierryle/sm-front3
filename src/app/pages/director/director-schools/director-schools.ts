import {Component, inject, signal} from '@angular/core';
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {EditSchool} from "@/pages/common/school/edit-school/edit-school";
import {Subject} from "rxjs";
import {EditTab, SIZE_MD} from "@/services/referentiel-service";
import {HeaderSchool} from "@/pages/common/school/header-school/header-school";
import {Footer} from "@/pages/common/footer/footer";
import {
    PersonControllerService,
    SchoolControllerService,
    SchoolDetailDto,
    SchoolRelationDto,
    SchoolWithPricesAndClosedDatesDto
} from "sm-swagger-client";
import {ConfirmationService, MessageService} from "primeng/api";
import {Button} from "primeng/button";
import {TableModule} from "primeng/table";
import {Toast} from "primeng/toast";
import {ConfirmDialog} from "primeng/confirmdialog";
import {SchoolStats} from "@/pages/common/school/school-stats/school-stats";
import {BaseList} from "@/pages/common/base-list";
import RoleEnum = SchoolRelationDto.RoleEnum;
import {SecurityService} from "@/security/security-service";
import {AuthResult} from "@/security/auth-result";

@Component({
    selector: 'app-director-schools',
    imports: [
        Button,
        TableModule,
        Toast,
        ConfirmDialog
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './director-schools.html',
    styleUrl: './director-schools.scss',
    standalone: true
})
export class DirectorSchools extends BaseList<SchoolDetailDto> {
    private schoolControllerService = inject(SchoolControllerService);
    private personControllerService = inject(PersonControllerService);
    private securityService = inject(SecurityService);

    onEditSchool(school: SchoolDetailDto): void {
        this.schoolControllerService.findSchoolById(school.id!).subscribe((result: SchoolWithPricesAndClosedDatesDto) => {
            const schoolDialogRef: DynamicDialogRef | null = this.dialogService.open(EditSchool, {
                data: {
                    object: signal<SchoolWithPricesAndClosedDatesDto | undefined>(result),
                    submit: new Subject<boolean>(),
                    valid: signal<boolean>(false),
                    tab: signal<EditTab>(EditTab.Infos),
                    role: signal<string>('DIRECTOR')
                },
                focusOnShow: false,
                width: SIZE_MD,
                templates: {
                    header: HeaderSchool,
                    footer: Footer
                }
            });

            schoolDialogRef?.onClose.subscribe((updated: boolean) => {
                if (updated) {
                    this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La mise à jour a été effectuée avec succès'});
                    this.refresh();
                }
            });
        });
    }

    onSchoolStats(school: SchoolDetailDto): void {
        this.dialogService.open(SchoolStats, {
            header: `Statistiques de l'école ${school.name}`,
            data: {
                object: signal<SchoolDetailDto>(school)
            },
            focusOnShow: false,
            width: SIZE_MD,
            closable: true
        });
    }

    onDeleteSchool(school: SchoolDetailDto): void {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir supprimer l\'école ${school.name} de votre liste ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                const schoolRelationDto: SchoolRelationDto = {
                    school: {id: school.id},
                    role: RoleEnum.Director
                };
                this.personControllerService.deleteSchoolRole(schoolRelationDto).subscribe(() => {
                    this.securityService.refreshToken().subscribe((result: AuthResult) => {
                        if (result.success) {
                            this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                            this.refresh();
                        } else {
                            this.messageService.add({severity: 'error', summary: 'Erreur', detail: result.error || 'Une erreur est survenue.'});
                        }
                    });
                });
            }
        });
    }

    private refresh(): void {
        this.schoolControllerService.findSchoolsAsRole('DIRECTOR').subscribe(updated => {
            this.objects = updated;
        });
    }
}
