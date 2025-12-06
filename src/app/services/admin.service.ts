import { Injectable } from '@angular/core';
import { SectorService } from './sector.service';

@Injectable({ providedIn: 'root' })
export class AdminService {
  constructor(private sectorService: SectorService) {}
}
