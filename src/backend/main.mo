import Text "mo:core/Text";
import Array "mo:core/Array";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";

actor {
  // Domain Types
  type StatusTimeline = {
    #Perencanaan;
    #Berjalan;
    #Selesai;
  };

  type StatusKPI = {
    #BelumTercapai;
    #DalamProgres;
    #Tercapai;
  };

  type PeriodeKPI = {
    #Bulanan;
    #Triwulan;
    #Tahunan;
    #Pekanan;
  };

  // Program Timeline Record
  type ProgramTimeline = {
    id : Nat;
    namaProgram : Text;
    deskripsi : Text;
    unitDivisiId : Nat;
    penanggungJawabId : Nat;
    tanggalMulai : Text;
    tanggalSelesai : Text;
    status : StatusTimeline;
    progress : Nat;
    createdBy : Principal;
  };

  // Team KPI Record (with optional deskripsi)
  type TeamKPI = {
    id : Nat;
    namaKPI : Text;
    deskripsi : ?Text; // Optional description field
    programTerkaitId : Nat;
    timPIC : Text;
    targetKPI : Nat;
    realisasiKPI : Nat;
    periode : PeriodeKPI;
    status : StatusKPI;
    tanggalMulaiKPI : Text;
    tanggalSelesaiKPI : Text;
    createdBy : Principal;
  };

  // Karyawan Record
  type Karyawan = {
    id : Nat;
    nama : Text;
    posisi : Text;
    unitDivisiId : Nat;
    email : Text;
  };

  // Unit Divisi Record
  type UnitDivisi = {
    id : Nat;
    namaUnit : Text;
    deskripsi : Text;
    kepalaUnit : Text;
  };

  public type DropdownOption = {
    id : Nat;
    text : Text;
    displayLabel : Text;
  };

  public type FilterDropdownOption = {
    id : Text;
    text : Text;
    displayLabel : Text;
  };

  // User Profile Type
  public type UserProfile = {
    name : Text;
    role : Text;
    email : Text;
  };

  // Id counters
  var programTimelineIdCounter = 1;
  var teamKPIIdCounter = 1;
  var karyawanIdCounter = 1;
  var unitDivisiIdCounter = 1;

  // Persistent storage using Maps
  let programTimelines = Map.empty<Nat, ProgramTimeline>();
  let teamKPIs = Map.empty<Nat, TeamKPI>();
  let karyawans = Map.empty<Nat, Karyawan>();
  let unitDivisis = Map.empty<Nat, UnitDivisi>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Use persistent variable for access control state
  var accessControlState = AccessControl.initState();

  // Initialize access control - first caller becomes admin
  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  // Assign role to user - admin only (enforced inside assignRole)
  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  // Get caller's role
  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  // Check if caller is admin
  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  // Check if caller is admin or coordinator (user role)
  public query ({ caller }) func isCallerAdminOrCoordinator() : async Bool {
    let role = AccessControl.getUserRole(accessControlState, caller);
    switch (role) {
      case (#admin) { true };
      case (#user) { true };
      case (#guest) { false };
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    // All authenticated users can view their own profile
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    // Only authenticated users (admin and user roles) can save profiles, not guests
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  module ProgramTimeline {
    public func compare(timeline1 : ProgramTimeline, timeline2 : ProgramTimeline) : Order.Order {
      Text.compare(timeline1.namaProgram, timeline2.namaProgram);
    };
  };

  module Karyawan {
    public func compare(karyawan1 : Karyawan, karyawan2 : Karyawan) : Order.Order {
      Text.compare(karyawan1.nama, karyawan2.nama);
    };
  };

  module UnitDivisi {
    public func compare(unit1 : UnitDivisi, unit2 : UnitDivisi) : Order.Order {
      Text.compare(unit1.namaUnit, unit2.namaUnit);
    };
  };

  // --- Program Timelines ---
  // Create - Admin and Coordinator only
  public shared ({ caller }) func createProgramTimeline(input : ProgramTimeline) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Admin and Team Coordinator can add programs");
    };

    let finalTimeline : ProgramTimeline = {
      input with
      createdBy = caller;
      id = programTimelineIdCounter;
    };

    programTimelines.add(programTimelineIdCounter, finalTimeline);
    programTimelineIdCounter += 1;
    finalTimeline.id;
  };

  // Update - Admin and Coordinator only
  public shared ({ caller }) func updateProgramTimeline(id : Nat, input : ProgramTimeline) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Admin and Team Coordinator can update programs");
    };

    if (not programTimelines.containsKey(id)) {
      Runtime.trap("Program Timeline not found");
    };

    let updatedTimeline : ProgramTimeline = {
      input with
      id = id;
      createdBy = caller;
    };

    programTimelines.add(id, updatedTimeline);
  };

  // Delete - Admin and Coordinator only
  public shared ({ caller }) func deleteProgramTimeline(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Admin and Team Coordinator can delete programs");
    };

    if (not programTimelines.containsKey(id)) {
      Runtime.trap("Program Timeline not found");
    };

    programTimelines.remove(id);
  };

  // Read operations - all authenticated users (including viewers/guests) can access
  public query ({ caller }) func getAllProgramTimelines() : async [ProgramTimeline] {
    // Viewers (guests) have read-only access - no restriction needed
    programTimelines.values().toArray().sort();
  };

  public query ({ caller }) func getActiveProgramTimelines() : async [ProgramTimeline] {
    // Viewers (guests) have read-only access - no restriction needed
    let filtered = List.empty<ProgramTimeline>();

    for ((_, program) in programTimelines.entries()) {
      switch (program.status) {
        case (#Berjalan) { filtered.add(program) };
        case (_) {};
      };
    };

    filtered.toArray().sort();
  };

  public query ({ caller }) func getProgramTimelineById(id : Nat) : async ?ProgramTimeline {
    // Viewers (guests) have read-only access - no restriction needed
    programTimelines.get(id);
  };

  public query ({ caller }) func searchProgramTimelines(searchText : Text) : async [ProgramTimeline] {
    // Viewers (guests) have read-only access - no restriction needed
    let searchResults = List.empty<ProgramTimeline>();

    for ((_, program) in programTimelines.entries()) {
      if (program.namaProgram.toLower().contains(#text(searchText))) {
        searchResults.add(program);
      };
    };

    searchResults.toArray();
  };

  public query ({ caller }) func getProgramTimelineCount() : async Nat {
    // Viewers (guests) have read-only access - no restriction needed
    programTimelines.size();
  };

  // --- Team KPIs ---
  // Updates to support new features:
  //  1. Optional deskripsi field
  //  2. Filtering by Program & PIC
  public shared ({ caller }) func createTeamKPI(input : TeamKPI) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Admin and Team Coordinator can add KPIs");
    };

    let finalKPI : TeamKPI = {
      input with
      createdBy = caller;
      id = teamKPIIdCounter;
    };

    teamKPIs.add(teamKPIIdCounter, finalKPI);
    teamKPIIdCounter += 1;
    finalKPI.id;
  };

  public shared ({ caller }) func updateTeamKPI(id : Nat, input : TeamKPI) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Admin and Team Coordinator can update KPIs");
    };

    if (not teamKPIs.containsKey(id)) {
      Runtime.trap("Team KPI not found");
    };

    let updatedKPI : TeamKPI = {
      input with
      id = id;
      createdBy = caller;
    };

    teamKPIs.add(id, updatedKPI);
  };

  public shared ({ caller }) func deleteTeamKPI(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Admin and Team Coordinator can delete KPIs");
    };

    teamKPIs.remove(id);
  };

  public query ({ caller }) func getAllTeamKPIs() : async [TeamKPI] {
    // Viewers (guests) have read-only access - no restriction needed
    teamKPIs.values().toArray();
  };

  public query ({ caller }) func getTeamKPIById(id : Nat) : async ?TeamKPI {
    // Viewers (guests) have read-only access - no restriction needed
    teamKPIs.get(id);
  };

  public query ({ caller }) func searchTeamKPIs(searchText : Text) : async [TeamKPI] {
    // Viewers (guests) have read-only access - no restriction needed
    let searchResults = List.empty<TeamKPI>();

    for ((_, kpi) in teamKPIs.entries()) {
      if (kpi.namaKPI.toLower().contains(#text(searchText))) {
        searchResults.add(kpi);
      };
    };

    searchResults.toArray();
  };

  public query ({ caller }) func getActiveKPIcount() : async Nat {
    // Viewers (guests) have read-only access - no restriction needed
    teamKPIs.size();
  };

  // --- FILTERING ---
  // Filter KPIs by Program
  public query ({ caller }) func filterTeamKPIsByProgram(programId : ?Nat) : async [TeamKPI] {
    // Viewers (guests) have read-only access - no restriction needed
    switch (programId) {
      case (?id) {
        if (id == 0) {
          return teamKPIs.values().toArray();
        } else {
          let filtered = List.empty<TeamKPI>();
          for ((_, kpi) in teamKPIs.entries()) {
            if (kpi.programTerkaitId == id) {
              filtered.add(kpi);
            };
          };
          return filtered.toArray();
        };
      };
      case (null) { teamKPIs.values().toArray() };
    };
  };

  // Filter KPIs by PIC (Team/Person in Charge)
  public query ({ caller }) func filterTeamKPIsByPIC(pic : ?Text) : async [TeamKPI] {
    // Viewers (guests) have read-only access - no restriction needed
    switch (pic) {
      case (?p) {
        if (p == "all") {
          return teamKPIs.values().toArray();
        } else {
          let filtered = List.empty<TeamKPI>();
          for ((_, kpi) in teamKPIs.entries()) {
            if (kpi.timPIC == p) {
              filtered.add(kpi);
            };
          };
          return filtered.toArray();
        };
      };
      case (null) { teamKPIs.values().toArray() };
    };
  };

  // Combined filter: Program + PIC
  public query ({ caller }) func filterTeamKPIsByProgramAndPIC(programId : ?Nat, pic : ?Text) : async [TeamKPI] {
    // Viewers (guests) have read-only access - no restriction needed
    let filtered = List.empty<TeamKPI>();

    for ((_, kpi) in teamKPIs.entries()) {
      let programMatches = switch (programId) {
        case (?id) { (id == 0) or (kpi.programTerkaitId == id) };
        case (null) { true };
      };
      let picMatches = switch (pic) {
        case (?p) { (p == "all") or (kpi.timPIC == p) };
        case (null) { true };
      };
      if (programMatches and picMatches) {
        filtered.add(kpi);
      };
    };

    filtered.toArray();
  };

  public query ({ caller }) func getUniquePICs() : async [Text] {
    // Viewers (guests) have read-only access - no restriction needed
    let uniquePICs = Map.empty<Text, Bool>();

    for ((_, kpi) in teamKPIs.entries()) {
      if (not uniquePICs.containsKey(kpi.timPIC)) {
        uniquePICs.add(kpi.timPIC, true);
      };
    };

    uniquePICs.keys().toArray();
  };

  // --- Karyawan (Employee) Management ---
  public shared ({ caller }) func createKaryawan(input : Karyawan) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Admin and Team Coordinator can add employees");
    };

    let finalKaryawan : Karyawan = {
      input with id = karyawanIdCounter;
    };

    karyawans.add(karyawanIdCounter, finalKaryawan);
    karyawanIdCounter += 1;
    finalKaryawan.id;
  };

  public shared ({ caller }) func updateKaryawan(id : Nat, input : Karyawan) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Admin and Team Coordinator can update employees");
    };

    if (not karyawans.containsKey(id)) {
      Runtime.trap("Employee not found");
    };

    let updatedKaryawan : Karyawan = {
      input with id = id;
    };

    karyawans.add(id, updatedKaryawan);
  };

  public shared ({ caller }) func deleteKaryawan(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Admin and Team Coordinator can delete employees");
    };

    karyawans.remove(id);
  };

  public query ({ caller }) func getAllKaryawans() : async [Karyawan] {
    // Viewers (guests) have read-only access - no restriction needed
    karyawans.values().toArray().sort();
  };

  public query ({ caller }) func searchKaryawans(searchText : Text) : async [Karyawan] {
    // Viewers (guests) have read-only access - no restriction needed
    let searchResults = List.empty<Karyawan>();

    for ((_, karyawan) in karyawans.entries()) {
      if (karyawan.nama.toLower().contains(#text(searchText))) {
        searchResults.add(karyawan);
      };
    };

    searchResults.toArray();
  };

  public query ({ caller }) func getKaryawanCount() : async Nat {
    // Viewers (guests) have read-only access - no restriction needed
    karyawans.size();
  };

  // --- Unit Divisi (Department) Management ---
  public shared ({ caller }) func createUnitDivisi(input : UnitDivisi) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Admin and Team Coordinator can add departments");
    };

    let finalUnitDivisi : UnitDivisi = {
      input with id = unitDivisiIdCounter;
    };

    unitDivisis.add(unitDivisiIdCounter, finalUnitDivisi);
    unitDivisiIdCounter += 1;
    finalUnitDivisi.id;
  };

  public shared ({ caller }) func updateUnitDivisi(id : Nat, input : UnitDivisi) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Admin and Team Coordinator can update departments");
    };

    if (not unitDivisis.containsKey(id)) {
      Runtime.trap("Department not found");
    };

    let updatedUnitDivisi : UnitDivisi = {
      input with id = id;
    };

    unitDivisis.add(id, updatedUnitDivisi);
  };

  public shared ({ caller }) func deleteUnitDivisi(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Admin and Team Coordinator can delete departments");
    };

    unitDivisis.remove(id);
  };

  public query ({ caller }) func getAllUnitDivisis() : async [UnitDivisi] {
    // Viewers (guests) have read-only access - no restriction needed
    unitDivisis.values().toArray().sort();
  };

  public query ({ caller }) func searchUnitDivisis(searchText : Text) : async [UnitDivisi] {
    // Viewers (guests) have read-only access - no restriction needed
    let searchResults = List.empty<UnitDivisi>();

    for ((_, unitDivisi) in unitDivisis.entries()) {
      if (unitDivisi.namaUnit.toLower().contains(#text(searchText))) {
        searchResults.add(unitDivisi);
      };
    };

    searchResults.toArray();
  };

  public query ({ caller }) func getUnitDivisiCount() : async Nat {
    // Viewers (guests) have read-only access - no restriction needed
    unitDivisis.size();
  };

  // --- Dropdown Providers ---
  public query ({ caller }) func getUnitDivisiDropdownOptions() : async [DropdownOption] {
    // Viewers (guests) have read-only access - no restriction needed
    let options = List.empty<DropdownOption>();

    for ((_, unit) in unitDivisis.entries()) {
      let option : DropdownOption = {
        id = unit.id;
        text = unit.namaUnit;
        displayLabel = unit.namaUnit;
      };
      options.add(option);
    };

    options.toArray();
  };

  public query ({ caller }) func getKaryawanDropdownOptions() : async [DropdownOption] {
    // Viewers (guests) have read-only access - no restriction needed
    let options = List.empty<DropdownOption>();

    for ((_, karyawan) in karyawans.entries()) {
      let option : DropdownOption = {
        id = karyawan.id;
        text = karyawan.nama;
        displayLabel = karyawan.nama;
      };
      options.add(option);
    };

    options.toArray();
  };

  public query ({ caller }) func getProgramDropdownOptions() : async [DropdownOption] {
    // Viewers (guests) have read-only access - no restriction needed
    let options = List.empty<DropdownOption>();

    for ((_, program) in programTimelines.entries()) {
      let option : DropdownOption = {
        id = program.id;
        text = program.namaProgram;
        displayLabel = program.namaProgram;
      };
      options.add(option);
    };

    options.toArray();
  };

  public query ({ caller }) func getUnitDivisiFilterOptions() : async [FilterDropdownOption] {
    // Viewers (guests) have read-only access - no restriction needed
    let options = List.empty<FilterDropdownOption>();
    // Add default "Semua Unit/Divisi" option
    let defaultOption : FilterDropdownOption = {
      id = "all";
      text = "Semua Unit/Divisi";
      displayLabel = "Semua Unit/Divisi";
    };
    options.add(defaultOption);

    for ((_, unit) in unitDivisis.entries()) {
      let option : FilterDropdownOption = {
        id = unit.id.toText();
        text = unit.namaUnit;
        displayLabel = unit.namaUnit;
      };
      options.add(option);
    };

    options.toArray();
  };

  // --- FILTERS ---
  public query ({ caller }) func getKPIProgramFilterOptions() : async [FilterDropdownOption] {
    // Viewers (guests) have read-only access - no restriction needed
    let options = List.empty<FilterDropdownOption>();
    // Add default "Semua Program" option
    let defaultOption : FilterDropdownOption = {
      id = "0";
      text = "Semua Program";
      displayLabel = "Semua Program";
    };
    options.add(defaultOption);

    for ((_, program) in programTimelines.entries()) {
      let option : FilterDropdownOption = {
        id = program.id.toText();
        text = program.namaProgram;
        displayLabel = program.namaProgram;
      };
      options.add(option);
    };

    options.toArray();
  };

  public query ({ caller }) func getKPIPICFilterOptions() : async [FilterDropdownOption] {
    // Viewers (guests) have read-only access - no restriction needed
    let options = List.empty<FilterDropdownOption>();
    // Add default "Semua PIC" option
    let defaultOption : FilterDropdownOption = {
      id = "all";
      text = "Semua PIC";
      displayLabel = "Semua PIC";
    };
    options.add(defaultOption);

    for ((_, kpi) in teamKPIs.entries()) {
      // Only add unique PIC values
      let alreadyAdded = options.toArray().find(func(p) { p.text == kpi.timPIC });
      switch (alreadyAdded) {
        case (null) {
          let option : FilterDropdownOption = {
            id = kpi.timPIC;
            text = kpi.timPIC;
            displayLabel = kpi.timPIC;
          };
          options.add(option);
        };
        case (_) {};
      };
    };

    options.toArray();
  };

  // --- REPORT FILTERING FEATURE ---
  public query ({ caller }) func filterProgramTimelinesByUnitDivisi(unitId : ?Text) : async [ProgramTimeline] {
    // Viewers (guests) have read-only access - no restriction needed
    switch (unitId) {
      case (?id) {
        if (id == "all") {
          return programTimelines.values().toArray();
        } else {
          let filtered = List.empty<ProgramTimeline>();
          for ((_, program) in programTimelines.entries()) {
            if (program.unitDivisiId.toText() == id) {
              filtered.add(program);
            };
          };
          return filtered.toArray();
        };
      };
      case (null) { programTimelines.values().toArray().sort() };
    };
  };

  public query ({ caller }) func filterTeamKPIsByUnitDivisi(unitId : ?Text) : async [TeamKPI] {
    // Viewers (guests) have read-only access - no restriction needed
    switch (unitId) {
      case (?id) {
        if (id == "all") {
          return teamKPIs.values().toArray();
        } else {
          let filtered = List.empty<TeamKPI>();
          for ((_, kpi) in teamKPIs.entries()) {
            // Look up the related program to get its unitDivisiId
            switch (programTimelines.get(kpi.programTerkaitId)) {
              case (?program) {
                if (program.unitDivisiId.toText() == id) {
                  filtered.add(kpi);
                };
              };
              case (null) {
                // KPI references non-existent program, skip it
              };
            };
          };
          return filtered.toArray();
        };
      };
      case (null) { teamKPIs.values().toArray() };
    };
  };

  public query ({ caller }) func getProgramTimelineIdCounter() : async Nat {
    // Viewers (guests) have read-only access - no restriction needed
    programTimelineIdCounter;
  };

  public query ({ caller }) func getTeamKPIIdCounter() : async Nat {
    // Viewers (guests) have read-only access - no restriction needed
    teamKPIIdCounter;
  };

  public query ({ caller }) func getKaryawanIdCounter() : async Nat {
    // Viewers (guests) have read-only access - no restriction needed
    karyawanIdCounter;
  };

  public query ({ caller }) func getUnitDivisiIdCounter() : async Nat {
    // Viewers (guests) have read-only access - no restriction needed
    unitDivisiIdCounter;
  };
};
