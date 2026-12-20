import {inject} from '@angular/core';
import {Router} from '@angular/router';

export function redirectLegacyHashUrl() {
    const router = inject(Router);
    const hash = window.location.hash; // ex: "#/school/ABC123"

    if (hash && hash.startsWith('#/')) {
        const legacyPath = hash.substring(1); // "/school/ABC123"
        const newPath = mapLegacyPathToNewPath(legacyPath);
        console.log('Redirection vers', newPath);
        router.navigateByUrl(newPath);
    }
}

function mapLegacyPathToNewPath(legacyPath: string): string {
    console.log('legacyPath : ', legacyPath);
    const regexSchool = /^\/school\/([^/]+)$/;
    const regexSchoolSubscription = /^\/school\/([^/]+)\/registration$/;

    let match = legacyPath.match(regexSchool);
    if (match) {
        return `/structure/${match[1]}`;
    }
    match = legacyPath.match(regexSchoolSubscription);
    if (match) {
        return `/structure/${match[1]}/registration`;
    }
    // return legacyPath;
    return '';
}
