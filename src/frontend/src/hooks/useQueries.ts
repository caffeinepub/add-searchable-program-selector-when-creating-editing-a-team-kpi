import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { ProgramTimeline, TeamKPI, UserProfile, UserRole, Karyawan, UnitDivisi, DropdownOption, FilterDropdownOption } from '../backend';
import { Principal } from '@icp-sdk/core/principal';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useGetCallerUserRole() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserRole>({
    queryKey: ['currentUserRole'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useIsCallerAdminOrCoordinator() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdminOrCoordinator'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.isCallerAdminOrCoordinator();
    },
    enabled: !!actor && !actorFetching,
  });
}

// Program Timeline Queries
export function useGetAllProgramTimelines() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ProgramTimeline[]>({
    queryKey: ['programTimelines'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProgramTimelines();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetActiveProgramTimelines() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ProgramTimeline[]>({
    queryKey: ['activeProgramTimelines'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActiveProgramTimelines();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetWeeklyActivePrograms() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ProgramTimeline[]>({
    queryKey: ['weeklyActivePrograms'],
    queryFn: async () => {
      if (!actor) return [];
      const allPrograms = await actor.getAllProgramTimelines();
      
      // Get current week's start and end dates
      const now = new Date();
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
      startOfWeek.setHours(0, 0, 0, 0);
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6); // Saturday
      endOfWeek.setHours(23, 59, 59, 999);
      
      // Filter programs active during current week
      return allPrograms.filter(program => {
        const startDate = new Date(program.tanggalMulai);
        const endDate = new Date(program.tanggalSelesai);
        
        // Program is active if current week overlaps with program dates
        return startDate <= endOfWeek && endDate >= startOfWeek;
      });
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetProgramTimelineCount() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['programTimelineCount'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getProgramTimelineCount();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSearchProgramTimelines(searchText: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ProgramTimeline[]>({
    queryKey: ['programTimelines', 'search', searchText],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchProgramTimelines(searchText);
    },
    enabled: !!actor && !actorFetching && searchText.length > 0,
  });
}

export function useCreateProgramTimeline() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: ProgramTimeline) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createProgramTimeline(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programTimelines'] });
      queryClient.invalidateQueries({ queryKey: ['activeProgramTimelines'] });
      queryClient.invalidateQueries({ queryKey: ['weeklyActivePrograms'] });
      queryClient.invalidateQueries({ queryKey: ['programTimelineCount'] });
      queryClient.invalidateQueries({ queryKey: ['programDropdownOptions'] });
      queryClient.invalidateQueries({ queryKey: ['kpiProgramFilterOptions'] });
    },
  });
}

export function useUpdateProgramTimeline() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, input }: { id: bigint; input: ProgramTimeline }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateProgramTimeline(id, input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programTimelines'] });
      queryClient.invalidateQueries({ queryKey: ['activeProgramTimelines'] });
      queryClient.invalidateQueries({ queryKey: ['weeklyActivePrograms'] });
      queryClient.invalidateQueries({ queryKey: ['programDropdownOptions'] });
      queryClient.invalidateQueries({ queryKey: ['kpiProgramFilterOptions'] });
    },
  });
}

export function useDeleteProgramTimeline() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteProgramTimeline(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programTimelines'] });
      queryClient.invalidateQueries({ queryKey: ['activeProgramTimelines'] });
      queryClient.invalidateQueries({ queryKey: ['weeklyActivePrograms'] });
      queryClient.invalidateQueries({ queryKey: ['programTimelineCount'] });
      queryClient.invalidateQueries({ queryKey: ['programDropdownOptions'] });
      queryClient.invalidateQueries({ queryKey: ['kpiProgramFilterOptions'] });
    },
  });
}

// Team KPI Queries
export function useGetAllTeamKPIs() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<TeamKPI[]>({
    queryKey: ['teamKPIs'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTeamKPIs();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetActiveKPICount() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['activeKPICount'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getActiveKPIcount();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSearchTeamKPIs(searchText: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<TeamKPI[]>({
    queryKey: ['teamKPIs', 'search', searchText],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchTeamKPIs(searchText);
    },
    enabled: !!actor && !actorFetching && searchText.length > 0,
  });
}

export function useFilterTeamKPIsByProgramAndPIC(programId: string | null, pic: string | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<TeamKPI[]>({
    queryKey: ['teamKPIs', 'filter', programId, pic],
    queryFn: async () => {
      if (!actor) return [];
      const programIdBigInt = programId && programId !== '0' ? BigInt(programId) : null;
      return actor.filterTeamKPIsByProgramAndPIC(programIdBigInt, pic);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateTeamKPI() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: TeamKPI) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createTeamKPI(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamKPIs'] });
      queryClient.invalidateQueries({ queryKey: ['activeKPICount'] });
      queryClient.invalidateQueries({ queryKey: ['kpiPICFilterOptions'] });
    },
  });
}

export function useUpdateTeamKPI() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, input }: { id: bigint; input: TeamKPI }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateTeamKPI(id, input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamKPIs'] });
      queryClient.invalidateQueries({ queryKey: ['kpiPICFilterOptions'] });
    },
  });
}

export function useDeleteTeamKPI() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteTeamKPI(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamKPIs'] });
      queryClient.invalidateQueries({ queryKey: ['activeKPICount'] });
      queryClient.invalidateQueries({ queryKey: ['kpiPICFilterOptions'] });
    },
  });
}

// Karyawan (Employee) Queries
export function useGetAllKaryawans() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Karyawan[]>({
    queryKey: ['karyawans'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllKaryawans();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetKaryawanCount() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['karyawanCount'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getKaryawanCount();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSearchKaryawans(searchText: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Karyawan[]>({
    queryKey: ['karyawans', 'search', searchText],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchKaryawans(searchText);
    },
    enabled: !!actor && !actorFetching && searchText.length > 0,
  });
}

export function useCreateKaryawan() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: Karyawan) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createKaryawan(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['karyawans'] });
      queryClient.invalidateQueries({ queryKey: ['karyawanCount'] });
      queryClient.invalidateQueries({ queryKey: ['karyawanDropdownOptions'] });
    },
  });
}

export function useUpdateKaryawan() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, input }: { id: bigint; input: Karyawan }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateKaryawan(id, input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['karyawans'] });
      queryClient.invalidateQueries({ queryKey: ['karyawanDropdownOptions'] });
    },
  });
}

export function useDeleteKaryawan() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteKaryawan(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['karyawans'] });
      queryClient.invalidateQueries({ queryKey: ['karyawanCount'] });
      queryClient.invalidateQueries({ queryKey: ['karyawanDropdownOptions'] });
    },
  });
}

// Unit Divisi (Department) Queries
export function useGetAllUnitDivisis() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UnitDivisi[]>({
    queryKey: ['unitDivisis'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUnitDivisis();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetUnitDivisiCount() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['unitDivisiCount'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getUnitDivisiCount();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSearchUnitDivisis(searchText: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UnitDivisi[]>({
    queryKey: ['unitDivisis', 'search', searchText],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchUnitDivisis(searchText);
    },
    enabled: !!actor && !actorFetching && searchText.length > 0,
  });
}

export function useCreateUnitDivisi() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UnitDivisi) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createUnitDivisi(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unitDivisis'] });
      queryClient.invalidateQueries({ queryKey: ['unitDivisiCount'] });
      queryClient.invalidateQueries({ queryKey: ['unitDivisiDropdownOptions'] });
      queryClient.invalidateQueries({ queryKey: ['unitDivisiFilterOptions'] });
    },
  });
}

export function useUpdateUnitDivisi() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, input }: { id: bigint; input: UnitDivisi }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateUnitDivisi(id, input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unitDivisis'] });
      queryClient.invalidateQueries({ queryKey: ['unitDivisiDropdownOptions'] });
      queryClient.invalidateQueries({ queryKey: ['unitDivisiFilterOptions'] });
    },
  });
}

export function useDeleteUnitDivisi() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteUnitDivisi(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unitDivisis'] });
      queryClient.invalidateQueries({ queryKey: ['unitDivisiCount'] });
      queryClient.invalidateQueries({ queryKey: ['unitDivisiDropdownOptions'] });
      queryClient.invalidateQueries({ queryKey: ['unitDivisiFilterOptions'] });
    },
  });
}

// Dropdown Options Queries
export function useGetUnitDivisiDropdownOptions() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<DropdownOption[]>({
    queryKey: ['unitDivisiDropdownOptions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUnitDivisiDropdownOptions();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetKaryawanDropdownOptions() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<DropdownOption[]>({
    queryKey: ['karyawanDropdownOptions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getKaryawanDropdownOptions();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetProgramDropdownOptions() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<DropdownOption[]>({
    queryKey: ['programDropdownOptions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProgramDropdownOptions();
    },
    enabled: !!actor && !actorFetching,
  });
}

// Report Filter Queries
export function useGetUnitDivisiFilterOptions() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FilterDropdownOption[]>({
    queryKey: ['unitDivisiFilterOptions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUnitDivisiFilterOptions();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useFilterProgramTimelinesByUnitDivisi(unitId: string | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ProgramTimeline[]>({
    queryKey: ['programTimelines', 'filter', unitId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.filterProgramTimelinesByUnitDivisi(unitId);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useFilterTeamKPIsByUnitDivisi(unitId: string | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<TeamKPI[]>({
    queryKey: ['teamKPIs', 'filter', unitId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.filterTeamKPIsByUnitDivisi(unitId);
    },
    enabled: !!actor && !actorFetching,
  });
}

// KPI Filter Options
export function useGetKPIProgramFilterOptions() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FilterDropdownOption[]>({
    queryKey: ['kpiProgramFilterOptions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getKPIProgramFilterOptions();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetKPIPICFilterOptions() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FilterDropdownOption[]>({
    queryKey: ['kpiPICFilterOptions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getKPIPICFilterOptions();
    },
    enabled: !!actor && !actorFetching,
  });
}
