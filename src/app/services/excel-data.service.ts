import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, firstValueFrom } from 'rxjs';
import * as XLSX from 'xlsx';

export interface StateDataFromExcel {
  state: string;
  bestPractices: number;
  policies: number;
  data: number;
  starters: number;
}

@Injectable({
  providedIn: 'root'
})
export class ExcelDataService {
  private stateDataSubject = new BehaviorSubject<StateDataFromExcel | null>(null);
  public stateData$: Observable<StateDataFromExcel | null> = this.stateDataSubject.asObservable();

  private allStateData: Map<string, StateDataFromExcel> = new Map();
  private loadingPromise: Promise<void>;

  constructor(private http: HttpClient) {
    this.loadingPromise = this.loadExcelData();
  }

  private async loadExcelData(): Promise<void> {
    try {
      const data = await firstValueFrom(
        this.http.get('assets/Niti data.xlsx', { responseType: 'arraybuffer' })
      );
      const workbook = XLSX.read(new Uint8Array(data), { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      jsonData.forEach((row: any) => {
        const state = (row['States and UT'] || '').trim().toLowerCase();
        if (state) {
          this.allStateData.set(state, {
            state: state,
            bestPractices: row['BestPractices'] || 0,
            policies: row['Policies'] || 0,
            data: row['Data'] || 0,
            starters: row['Starters'] || 0
          });
        }
      });
    } catch (error) {
      console.error('Error loading Excel file:', error);
    }
  }

  async getStateData(stateName: string): Promise<StateDataFromExcel | null> {
    // Wait for data to be loaded before returning
    await this.loadingPromise;
    if (!stateName) {
      return null;
    }
    const normalizedState = stateName.trim().toLowerCase();
    return this.allStateData.get(normalizedState) || null;
  }

  getAllStateData(): Map<string, StateDataFromExcel> {
    return this.allStateData;
  }

  setStateData(stateName: string): void {
    this.getStateData(stateName).then((data) => {
      this.stateDataSubject.next(data);
    });
  }
}

