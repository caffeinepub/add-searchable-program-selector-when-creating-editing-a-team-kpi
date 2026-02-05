import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TeamKPI {
    id: bigint;
    status: StatusKPI;
    timPIC: string;
    programTerkaitId: bigint;
    createdBy: Principal;
    deskripsi?: string;
    realisasiKPI: bigint;
    targetKPI: bigint;
    periode: PeriodeKPI;
    namaKPI: string;
    tanggalSelesaiKPI: string;
    tanggalMulaiKPI: string;
}
export interface Karyawan {
    id: bigint;
    unitDivisiId: bigint;
    nama: string;
    email: string;
    posisi: string;
}
export interface ProgramTimeline {
    id: bigint;
    status: StatusTimeline;
    penanggungJawabId: bigint;
    unitDivisiId: bigint;
    createdBy: Principal;
    deskripsi: string;
    namaProgram: string;
    tanggalSelesai: string;
    progress: bigint;
    tanggalMulai: string;
}
export interface DropdownOption {
    id: bigint;
    text: string;
    displayLabel: string;
}
export interface UnitDivisi {
    id: bigint;
    deskripsi: string;
    kepalaUnit: string;
    namaUnit: string;
}
export interface FilterDropdownOption {
    id: string;
    text: string;
    displayLabel: string;
}
export interface UserProfile {
    name: string;
    role: string;
    email: string;
}
export enum PeriodeKPI {
    Triwulan = "Triwulan",
    Pekanan = "Pekanan",
    Tahunan = "Tahunan",
    Bulanan = "Bulanan"
}
export enum StatusKPI {
    Tercapai = "Tercapai",
    DalamProgres = "DalamProgres",
    BelumTercapai = "BelumTercapai"
}
export enum StatusTimeline {
    Berjalan = "Berjalan",
    Perencanaan = "Perencanaan",
    Selesai = "Selesai"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createKaryawan(input: Karyawan): Promise<bigint>;
    createProgramTimeline(input: ProgramTimeline): Promise<bigint>;
    createTeamKPI(input: TeamKPI): Promise<bigint>;
    createUnitDivisi(input: UnitDivisi): Promise<bigint>;
    deleteKaryawan(id: bigint): Promise<void>;
    deleteProgramTimeline(id: bigint): Promise<void>;
    deleteTeamKPI(id: bigint): Promise<void>;
    deleteUnitDivisi(id: bigint): Promise<void>;
    filterProgramTimelinesByUnitDivisi(unitId: string | null): Promise<Array<ProgramTimeline>>;
    filterTeamKPIsByPIC(pic: string | null): Promise<Array<TeamKPI>>;
    filterTeamKPIsByProgram(programId: bigint | null): Promise<Array<TeamKPI>>;
    filterTeamKPIsByProgramAndPIC(programId: bigint | null, pic: string | null): Promise<Array<TeamKPI>>;
    filterTeamKPIsByUnitDivisi(unitId: string | null): Promise<Array<TeamKPI>>;
    getActiveKPIcount(): Promise<bigint>;
    getActiveProgramTimelines(): Promise<Array<ProgramTimeline>>;
    getAllKaryawans(): Promise<Array<Karyawan>>;
    getAllProgramTimelines(): Promise<Array<ProgramTimeline>>;
    getAllTeamKPIs(): Promise<Array<TeamKPI>>;
    getAllUnitDivisis(): Promise<Array<UnitDivisi>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getKPIPICFilterOptions(): Promise<Array<FilterDropdownOption>>;
    getKPIProgramFilterOptions(): Promise<Array<FilterDropdownOption>>;
    getKaryawanCount(): Promise<bigint>;
    getKaryawanDropdownOptions(): Promise<Array<DropdownOption>>;
    getKaryawanIdCounter(): Promise<bigint>;
    getProgramDropdownOptions(): Promise<Array<DropdownOption>>;
    getProgramTimelineById(id: bigint): Promise<ProgramTimeline | null>;
    getProgramTimelineCount(): Promise<bigint>;
    getProgramTimelineIdCounter(): Promise<bigint>;
    getTeamKPIById(id: bigint): Promise<TeamKPI | null>;
    getTeamKPIIdCounter(): Promise<bigint>;
    getUniquePICs(): Promise<Array<string>>;
    getUnitDivisiCount(): Promise<bigint>;
    getUnitDivisiDropdownOptions(): Promise<Array<DropdownOption>>;
    getUnitDivisiFilterOptions(): Promise<Array<FilterDropdownOption>>;
    getUnitDivisiIdCounter(): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initializeAccessControl(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    isCallerAdminOrCoordinator(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchKaryawans(searchText: string): Promise<Array<Karyawan>>;
    searchProgramTimelines(searchText: string): Promise<Array<ProgramTimeline>>;
    searchTeamKPIs(searchText: string): Promise<Array<TeamKPI>>;
    searchUnitDivisis(searchText: string): Promise<Array<UnitDivisi>>;
    updateKaryawan(id: bigint, input: Karyawan): Promise<void>;
    updateProgramTimeline(id: bigint, input: ProgramTimeline): Promise<void>;
    updateTeamKPI(id: bigint, input: TeamKPI): Promise<void>;
    updateUnitDivisi(id: bigint, input: UnitDivisi): Promise<void>;
}
