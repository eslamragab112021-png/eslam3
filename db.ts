import { Company, Shipment, ActivityLog, AppSettings, ZonePricing, SavedMapping, Driver, Vehicle } from '../types';
import { presetCompanies, sampleShipments, defaultSettings, defaultZones } from '../data';

// Custom event to notify the application when SQL log updates
export interface SqlLogEntry {
  id: string;
  timestamp: string;
  query: string;
  affectedRows: number;
  type: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'SCHEMA' | 'BACKUP';
}

class LocalDatabase {
  private sqlLogs: SqlLogEntry[] = [];
  private logCallbacks: ((logs: SqlLogEntry[]) => void)[] = [];

  constructor() {
    this.initialize();
  }

  // Generate unique tracking number e.g. GLB260710001
  public generateNextTrackingNumber(sequence: number): string {
    const settings = this.getSettings();
    const prefix = settings.trackingPrefix || 'GLB';
    const yearMonth = '2607'; // current simulated date (July 2026)
    const paddedSeq = String(sequence).padStart(5, '0');
    return `${prefix}${yearMonth}${paddedSeq}`;
  }

  private addSqlLog(query: string, affectedRows: number, type: SqlLogEntry['type']) {
    const entry: SqlLogEntry = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString('ar-EG'),
      query,
      affectedRows,
      type
    };
    this.sqlLogs = [entry, ...this.sqlLogs].slice(0, 50); // Keep last 50 logs
    this.logCallbacks.forEach(cb => cb(this.sqlLogs));
  }

  public subscribeToSqlLogs(callback: (logs: SqlLogEntry[]) => void) {
    this.logCallbacks.push(callback);
    callback(this.sqlLogs);
    return () => {
      this.logCallbacks = this.logCallbacks.filter(cb => cb !== callback);
    };
  }

  public getSqlLogs(): SqlLogEntry[] {
    return this.sqlLogs;
  }

  private initialize() {
    this.addSqlLog("CREATE TABLE IF NOT EXISTS companies (id TEXT PRIMARY KEY, name TEXT, contactPerson TEXT, phone TEXT, email TEXT, address TEXT, logoUrl TEXT, notes TEXT);", 0, "SCHEMA");
    this.addSqlLog("CREATE TABLE IF NOT EXISTS shipments (id TEXT PRIMARY KEY, trackingNumber TEXT UNIQUE, senderCompany TEXT, senderName TEXT, senderPhone TEXT, receiverName TEXT, receiverPhone TEXT, governorate TEXT, city TEXT, address TEXT, cod REAL, weight REAL, notes TEXT, type TEXT, createdAt TEXT, status TEXT, shippingFee REAL, pickupAddress TEXT, deliveryAddress TEXT, driverName TEXT, vehiclePlate TEXT, itemsDescription TEXT, packagesCount INTEGER, paymentStatus TEXT, signature TEXT);", 0, "SCHEMA");
    this.addSqlLog("CREATE TABLE IF NOT EXISTS activity_logs (id TEXT PRIMARY KEY, timestamp TEXT, fileName TEXT, waybillsCount INTEGER, companyName TEXT, user TEXT, paperSize TEXT, status TEXT);", 0, "SCHEMA");
    this.addSqlLog("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);", 0, "SCHEMA");
    this.addSqlLog("CREATE TABLE IF NOT EXISTS zones (id TEXT PRIMARY KEY, name TEXT, governorates TEXT, firstKgPrice REAL, additionalKgPrice REAL, codFee REAL, additionalFee REAL);", 0, "SCHEMA");
    this.addSqlLog("CREATE TABLE IF NOT EXISTS saved_mappings (id TEXT PRIMARY KEY, name TEXT, mappings TEXT);", 0, "SCHEMA");
    this.addSqlLog("CREATE TABLE IF NOT EXISTS drivers (id TEXT PRIMARY KEY, name TEXT, phone TEXT, licenseNumber TEXT, notes TEXT);", 0, "SCHEMA");
    this.addSqlLog("CREATE TABLE IF NOT EXISTS vehicles (id TEXT PRIMARY KEY, plateNumber TEXT, type TEXT, model TEXT, driverId TEXT);", 0, "SCHEMA");
    this.addSqlLog("CREATE TABLE IF NOT EXISTS branches (id TEXT PRIMARY KEY, name TEXT, code TEXT, address TEXT, phone TEXT, manager TEXT, employeeCount INTEGER);", 0, "SCHEMA");
    this.addSqlLog("CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, username TEXT, email TEXT, role TEXT, branchId TEXT, status TEXT);", 0, "SCHEMA");

    if (!localStorage.getItem('ps_branches')) {
      const defaultBranches = [
        { id: "br-1", name: "فرع القاهرة الرئيسي (HQ)", code: "CAI-01", address: "وسط البلد، القاهرة", phone: "0225112233", manager: "م. محمد رأفت", employeeCount: 24 },
        { id: "br-2", name: "فرع الإسكندرية", code: "ALX-02", address: "سموحة، الإسكندرية", phone: "0348556677", manager: "أ. حازم شرف", employeeCount: 12 },
        { id: "br-3", name: "فرع طنطا (الدلتا)", code: "TTA-03", address: "شارع البحر، طنطا", phone: "040334455", manager: "أ. رأفت سليم", employeeCount: 8 }
      ];
      localStorage.setItem('ps_branches', JSON.stringify(defaultBranches));
      this.addSqlLog(`INSERT INTO branches SELECT * FROM default_branches;`, defaultBranches.length, "INSERT");
    }

    if (!localStorage.getItem('ps_users')) {
      const defaultUsers = [
        { id: "u-1", username: "admin", email: "admin@primeship.com", role: "admin", branchId: "br-1", status: "active" },
        { id: "u-2", username: "supervisor", email: "super@primeship.com", role: "supervisor", branchId: "br-1", status: "active" },
        { id: "u-3", username: "employee", email: "emp@primeship.com", role: "employee", branchId: "br-2", status: "active" }
      ];
      localStorage.setItem('ps_users', JSON.stringify(defaultUsers));
      this.addSqlLog(`INSERT INTO users SELECT * FROM default_users;`, defaultUsers.length, "INSERT");
    }

    if (!localStorage.getItem('ps_drivers')) {
      const defaultDrivers: Driver[] = [
        { id: "drv-1", name: "كابتن أحمد علي", phone: "01234567890", licenseNumber: "123456", notes: "سائق ملتزم بالبضائع والتحصيل السريع" },
        { id: "drv-2", name: "كابتن محمود سالم", phone: "01112223334", licenseNumber: "789012", notes: "خبير بمناطق الصعيد والوجه القبلي" }
      ];
      localStorage.setItem('ps_drivers', JSON.stringify(defaultDrivers));
      this.addSqlLog(`INSERT INTO drivers SELECT * FROM default_drivers;`, defaultDrivers.length, "INSERT");
    }

    if (!localStorage.getItem('ps_vehicles')) {
      const defaultVehicles: Vehicle[] = [
        { id: "vh-1", plateNumber: "أ ب ج 1234", type: "ربع نقل (دبابة)", model: "شيفورليه 2024", driverId: "drv-1" },
        { id: "vh-2", plateNumber: "د هـ و 5678", type: "جامبو مغلقة", model: "إيسوزو 2025", driverId: "drv-2" }
      ];
      localStorage.setItem('ps_vehicles', JSON.stringify(defaultVehicles));
      this.addSqlLog(`INSERT INTO vehicles SELECT * FROM default_vehicles;`, defaultVehicles.length, "INSERT");
    }

    if (!localStorage.getItem('ps_companies')) {
      localStorage.setItem('ps_companies', JSON.stringify(presetCompanies));
      this.addSqlLog(`INSERT INTO companies SELECT * FROM preset_companies;`, presetCompanies.length, "INSERT");
    }
    if (!localStorage.getItem('ps_shipments')) {
      // Add status and shippingFee to preset sample shipments for completeness
      const completeSamples = sampleShipments.map((s, idx) => ({
        ...s,
        status: idx === 0 ? 'delivered' : idx === 1 ? 'returned' : 'pending',
        shippingFee: s.shippingFee || (idx === 0 ? 40 : idx === 1 ? 45 : 50)
      }));
      localStorage.setItem('ps_shipments', JSON.stringify(completeSamples));
      this.addSqlLog(`INSERT INTO shipments SELECT * FROM sample_shipments;`, completeSamples.length, "INSERT");
    }
    if (!localStorage.getItem('ps_settings')) {
      localStorage.setItem('ps_settings', JSON.stringify(defaultSettings));
      this.addSqlLog(`INSERT INTO settings VALUES ('app_config', '${JSON.stringify(defaultSettings)}');`, 1, "INSERT");
    }
    if (!localStorage.getItem('ps_zones')) {
      localStorage.setItem('ps_zones', JSON.stringify(defaultZones));
      this.addSqlLog(`INSERT INTO zones SELECT * FROM default_zones;`, defaultZones.length, "INSERT");
    }
    if (!localStorage.getItem('ps_saved_mappings')) {
      const initialMappings: SavedMapping[] = [
        {
          id: 'm1',
          name: 'الربط القياسي لملفات تجار ملابس',
          mappings: {
            senderCompany: 'اسم العميل المرسل',
            receiverName: 'الاسم',
            receiverPhone: 'الموبايل',
            governorate: 'المحافظة',
            city: 'المدينة',
            address: 'العنوان بالتفصيل',
            cod: 'سعر المنتج COD',
            weight: 'الوزن كجم',
            notes: 'ملاحظات الشحنة',
            type: 'نوع الطرد'
          }
        }
      ];
      localStorage.setItem('ps_saved_mappings', JSON.stringify(initialMappings));
      this.addSqlLog(`INSERT INTO saved_mappings SELECT * FROM preset_mappings;`, 1, "INSERT");
    }
    if (!localStorage.getItem('ps_activity_logs')) {
      const initialLogs: ActivityLog[] = [
        {
          id: 'log1',
          timestamp: '2026-07-06 14:22',
          fileName: 'شحنات_ملابس_الصيف.xlsx',
          waybillsCount: 35,
          companyName: 'سوق الأناقة للموضة',
          user: 'مسؤول الشحن الرئيسي',
          paperSize: 'A6',
          status: 'success'
        },
        {
          id: 'log2',
          timestamp: '2026-07-07 09:12',
          fileName: 'أجهزة_إلكترونية_عاجلة.xls',
          waybillsCount: 8,
          companyName: 'تكنو باي للإلكترونيات',
          user: 'مدير العمليات',
          paperSize: 'A4',
          status: 'success'
        }
      ];
      localStorage.setItem('ps_activity_logs', JSON.stringify(initialLogs));
      this.addSqlLog(`INSERT INTO activity_logs VALUES (...);`, 2, "INSERT");
    }
  }


  // --- COMPANIES ---
  public getCompanies(): Company[] {
    this.addSqlLog("SELECT * FROM companies ORDER BY name ASC;", 0, "SELECT");
    const data = localStorage.getItem('ps_companies');
    return data ? JSON.parse(data) : [];
  }

  public saveCompany(company: Company): Company[] {
    const companies = this.getCompanies();
    const index = companies.findIndex(c => c.id === company.id);
    let affected = 1;
    if (index >= 0) {
      companies[index] = company;
      this.addSqlLog(`UPDATE companies SET name='${company.name}', contactPerson='${company.contactPerson}', phone='${company.phone}' WHERE id='${company.id}';`, affected, "UPDATE");
    } else {
      companies.push(company);
      this.addSqlLog(`INSERT INTO companies (id, name, contactPerson, phone, email, address, logoUrl, notes) VALUES ('${company.id}', '${company.name}', '${company.contactPerson}', '${company.phone}', '${company.email}', '${company.address}', '${company.logoUrl || ''}', '${company.notes || ''}');`, affected, "INSERT");
    }
    localStorage.setItem('ps_companies', JSON.stringify(companies));
    return companies;
  }

  public deleteCompany(id: string): Company[] {
    const companies = this.getCompanies();
    const filtered = companies.filter(c => c.id !== id);
    const affected = companies.length - filtered.length;
    localStorage.setItem('ps_companies', JSON.stringify(filtered));
    this.addSqlLog(`DELETE FROM companies WHERE id='${id}';`, affected, "DELETE");
    return filtered;
  }

  // --- SHIPMENTS ---
  public getShipments(): Shipment[] {
    this.addSqlLog("SELECT * FROM shipments ORDER BY createdAt DESC;", 0, "SELECT");
    const data = localStorage.getItem('ps_shipments');
    return data ? JSON.parse(data) : [];
  }

  public saveShipment(shipment: Shipment): Shipment[] {
    const shipments = this.getShipments();
    const index = shipments.findIndex(s => s.id === shipment.id);
    if (index >= 0) {
      shipments[index] = shipment;
      this.addSqlLog(`UPDATE shipments SET receiverName='${shipment.receiverName}', cod=${shipment.cod} WHERE id='${shipment.id}';`, 1, "UPDATE");
    } else {
      shipments.unshift(shipment);
      this.addSqlLog(`INSERT INTO shipments VALUES ('${shipment.id}', '${shipment.trackingNumber}', ...);`, 1, "INSERT");
    }
    localStorage.setItem('ps_shipments', JSON.stringify(shipments));
    return shipments;
  }

  public addMultipleShipments(newShipments: Shipment[]): Shipment[] {
    const shipments = this.getShipments();
    const combined = [...newShipments, ...shipments];
    localStorage.setItem('ps_shipments', JSON.stringify(combined));
    this.addSqlLog(`INSERT INTO shipments SELECT * FROM uploaded_temp_table; -- Batch insert`, newShipments.length, "INSERT");
    return combined;
  }

  public clearAllShipments(): void {
    localStorage.setItem('ps_shipments', JSON.stringify([]));
    this.addSqlLog("DELETE FROM shipments; -- Cleared shipments history", 0, "DELETE");
  }

  public deleteShipment(id: string): Shipment[] {
    const shipments = this.getShipments();
    const filtered = shipments.filter(s => s.id !== id);
    const affected = shipments.length - filtered.length;
    localStorage.setItem('ps_shipments', JSON.stringify(filtered));
    this.addSqlLog(`DELETE FROM shipments WHERE id='${id}';`, affected, "DELETE");
    return filtered;
  }

  // --- SETTINGS ---
  public getSettings(): AppSettings {
    const data = localStorage.getItem('ps_settings');
    return data ? JSON.parse(data) : defaultSettings;
  }

  public saveSettings(settings: AppSettings): void {
    localStorage.setItem('ps_settings', JSON.stringify(settings));
    this.addSqlLog(`UPDATE settings SET value='${JSON.stringify(settings)}' WHERE key='app_config';`, 1, "UPDATE");
  }

  public incrementTrackingSequence(count: number): void {
    const settings = this.getSettings();
    settings.nextTrackingSequence += count;
    this.saveSettings(settings);
    this.addSqlLog(`UPDATE settings SET nextTrackingSequence=nextTrackingSequence+${count};`, 1, "UPDATE");
  }

  // --- ACTIVITY LOGS ---
  public getActivityLogs(): ActivityLog[] {
    this.addSqlLog("SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT 50;", 0, "SELECT");
    const data = localStorage.getItem('ps_activity_logs');
    return data ? JSON.parse(data) : [];
  }

  public addActivityLog(log: ActivityLog): ActivityLog[] {
    const logs = this.getActivityLogs();
    logs.unshift(log);
    localStorage.setItem('ps_activity_logs', JSON.stringify(logs));
    this.addSqlLog(`INSERT INTO activity_logs (id, timestamp, fileName, waybillsCount, companyName, user, paperSize, status) VALUES ('${log.id}', '${log.timestamp}', '${log.fileName}', ${log.waybillsCount}, '${log.companyName}', '${log.user}', '${log.paperSize}', '${log.status}');`, 1, "INSERT");
    return logs;
  }

  public clearActivityLogs(): void {
    localStorage.setItem('ps_activity_logs', JSON.stringify([]));
    this.addSqlLog("DELETE FROM activity_logs; -- Cleared transaction history", 0, "DELETE");
  }

  // --- BACKUP & RESTORE ---
  public exportBackup(): void {
    const backupData = {
      companies: this.getCompanies(),
      shipments: this.getShipments(),
      settings: this.getSettings(),
      activity_logs: this.getActivityLogs(),
      zones: this.getZones(),
      saved_mappings: this.getSavedMappings(),
      drivers: this.getDrivers(),
      vehicles: this.getVehicles(),
      backupTime: new Date().toISOString(),
      app: 'PrimeShip Desktop'
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `PrimeShip_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    this.addSqlLog("BACKUP DATABASE TO 'PrimeShip_Backup.json';", 1, "BACKUP");
  }

  public importBackup(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      if (data.app === 'PrimeShip Desktop' || data.app === 'CourierSuite' || data.companies) {
        if (data.companies) localStorage.setItem('ps_companies', JSON.stringify(data.companies));
        if (data.shipments) localStorage.setItem('ps_shipments', JSON.stringify(data.shipments));
        if (data.settings) localStorage.setItem('ps_settings', JSON.stringify(data.settings));
        if (data.activity_logs) localStorage.setItem('ps_activity_logs', JSON.stringify(data.activity_logs));
        if (data.zones) localStorage.setItem('ps_zones', JSON.stringify(data.zones));
        if (data.saved_mappings) localStorage.setItem('ps_saved_mappings', JSON.stringify(data.saved_mappings));
        if (data.drivers) localStorage.setItem('ps_drivers', JSON.stringify(data.drivers));
        if (data.vehicles) localStorage.setItem('ps_vehicles', JSON.stringify(data.vehicles));
        
        this.addSqlLog("RESTORE DATABASE FROM BACKUP; -- Successfully restored tables", 8, "BACKUP");
        return true;
      }
      return false;
    } catch (e) {
      this.addSqlLog("RESTORE DATABASE FAILED; -- Invalid JSON backup format", 0, "BACKUP");
      return false;
    }
  }

  // --- ZONES ---
  public getZones(): ZonePricing[] {
    this.addSqlLog("SELECT * FROM zones ORDER BY name ASC;", 0, "SELECT");
    const data = localStorage.getItem('ps_zones');
    return data ? JSON.parse(data) : defaultZones;
  }

  public saveZone(zone: ZonePricing): ZonePricing[] {
    const zones = this.getZones();
    const index = zones.findIndex(z => z.id === zone.id);
    let affected = 1;
    if (index >= 0) {
      zones[index] = zone;
      this.addSqlLog(`UPDATE zones SET name='${zone.name}', firstKgPrice=${zone.firstKgPrice}, additionalKgPrice=${zone.additionalKgPrice}, codFee=${zone.codFee} WHERE id='${zone.id}';`, affected, "UPDATE");
    } else {
      zones.push(zone);
      this.addSqlLog(`INSERT INTO zones VALUES ('${zone.id}', '${zone.name}', '${zone.governorates.join(",")}', ${zone.firstKgPrice}, ${zone.additionalKgPrice}, ${zone.codFee}, ${zone.additionalFee || 0});`, affected, "INSERT");
    }
    localStorage.setItem('ps_zones', JSON.stringify(zones));
    return zones;
  }

  public deleteZone(id: string): ZonePricing[] {
    const zones = this.getZones();
    const filtered = zones.filter(z => z.id !== id);
    const affected = zones.length - filtered.length;
    localStorage.setItem('ps_zones', JSON.stringify(filtered));
    this.addSqlLog(`DELETE FROM zones WHERE id='${id}';`, affected, "DELETE");
    return filtered;
  }

  // --- COLUMN MAPPINGS ---
  public getSavedMappings(): SavedMapping[] {
    this.addSqlLog("SELECT * FROM saved_mappings ORDER BY name ASC;", 0, "SELECT");
    const data = localStorage.getItem('ps_saved_mappings');
    return data ? JSON.parse(data) : [];
  }

  public saveMapping(mapping: SavedMapping): SavedMapping[] {
    const mappings = this.getSavedMappings();
    const index = mappings.findIndex(m => m.id === mapping.id);
    let affected = 1;
    if (index >= 0) {
      mappings[index] = mapping;
      this.addSqlLog(`UPDATE saved_mappings SET name='${mapping.name}' WHERE id='${mapping.id}';`, affected, "UPDATE");
    } else {
      mappings.push(mapping);
      this.addSqlLog(`INSERT INTO saved_mappings VALUES ('${mapping.id}', '${mapping.name}', '${JSON.stringify(mapping.mappings)}');`, affected, "INSERT");
    }
    localStorage.setItem('ps_saved_mappings', JSON.stringify(mappings));
    return mappings;
  }

  public deleteMapping(id: string): SavedMapping[] {
    const mappings = this.getSavedMappings();
    const filtered = mappings.filter(m => m.id !== id);
    const affected = mappings.length - filtered.length;
    localStorage.setItem('ps_saved_mappings', JSON.stringify(filtered));
    this.addSqlLog(`DELETE FROM saved_mappings WHERE id='${id}';`, affected, "DELETE");
    return filtered;
  }

  // --- DRIVERS ---
  public getDrivers(): Driver[] {
    this.addSqlLog("SELECT * FROM drivers ORDER BY name ASC;", 0, "SELECT");
    const data = localStorage.getItem('ps_drivers');
    return data ? JSON.parse(data) : [];
  }

  public saveDriver(driver: Driver): Driver[] {
    const drivers = this.getDrivers();
    const index = drivers.findIndex(d => d.id === driver.id);
    let affected = 1;
    if (index >= 0) {
      drivers[index] = driver;
      this.addSqlLog(`UPDATE drivers SET name='${driver.name}', phone='${driver.phone}', licenseNumber='${driver.licenseNumber}' WHERE id='${driver.id}';`, affected, "UPDATE");
    } else {
      drivers.push(driver);
      this.addSqlLog(`INSERT INTO drivers VALUES ('${driver.id}', '${driver.name}', '${driver.phone}', '${driver.licenseNumber}', '${driver.notes || ''}');`, affected, "INSERT");
    }
    localStorage.setItem('ps_drivers', JSON.stringify(drivers));
    return drivers;
  }

  public deleteDriver(id: string): Driver[] {
    const drivers = this.getDrivers();
    const filtered = drivers.filter(d => d.id !== id);
    const affected = drivers.length - filtered.length;
    localStorage.setItem('ps_drivers', JSON.stringify(filtered));
    this.addSqlLog(`DELETE FROM drivers WHERE id='${id}';`, affected, "DELETE");
    return filtered;
  }

  // --- VEHICLES ---
  public getVehicles(): Vehicle[] {
    this.addSqlLog("SELECT * FROM vehicles ORDER BY plateNumber ASC;", 0, "SELECT");
    const data = localStorage.getItem('ps_vehicles');
    return data ? JSON.parse(data) : [];
  }

  public saveVehicle(vehicle: Vehicle): Vehicle[] {
    const vehicles = this.getVehicles();
    const index = vehicles.findIndex(v => v.id === vehicle.id);
    let affected = 1;
    if (index >= 0) {
      vehicles[index] = vehicle;
      this.addSqlLog(`UPDATE vehicles SET plateNumber='${vehicle.plateNumber}', type='${vehicle.type}', model='${vehicle.model}', driverId='${vehicle.driverId || ''}' WHERE id='${vehicle.id}';`, affected, "UPDATE");
    } else {
      vehicles.push(vehicle);
      this.addSqlLog(`INSERT INTO vehicles VALUES ('${vehicle.id}', '${vehicle.plateNumber}', '${vehicle.type}', '${vehicle.model}', '${vehicle.driverId || ''}');`, affected, "INSERT");
    }
    localStorage.setItem('ps_vehicles', JSON.stringify(vehicles));
    return vehicles;
  }

  public deleteVehicle(id: string): Vehicle[] {
    const vehicles = this.getVehicles();
    const filtered = vehicles.filter(v => v.id !== id);
    const affected = vehicles.length - filtered.length;
    localStorage.setItem('ps_vehicles', JSON.stringify(filtered));
    this.addSqlLog(`DELETE FROM vehicles WHERE id='${id}';`, affected, "DELETE");
    return filtered;
  }

  // --- BRANCHES ---
  public getBranches(): any[] {
    this.addSqlLog("SELECT * FROM branches ORDER BY name ASC;", 0, "SELECT");
    const data = localStorage.getItem('ps_branches');
    return data ? JSON.parse(data) : [];
  }

  public saveBranch(branch: any): any[] {
    const branches = this.getBranches();
    const index = branches.findIndex(b => b.id === branch.id);
    let affected = 1;
    if (index >= 0) {
      branches[index] = branch;
      this.addSqlLog(`UPDATE branches SET name='${branch.name}', code='${branch.code}', manager='${branch.manager}' WHERE id='${branch.id}';`, affected, "UPDATE");
    } else {
      branches.push(branch);
      this.addSqlLog(`INSERT INTO branches VALUES ('${branch.id}', '${branch.name}', '${branch.code}', '${branch.address}', '${branch.phone}', '${branch.manager}', ${branch.employeeCount});`, affected, "INSERT");
    }
    localStorage.setItem('ps_branches', JSON.stringify(branches));
    return branches;
  }

  public deleteBranch(id: string): any[] {
    const branches = this.getBranches();
    const filtered = branches.filter(b => b.id !== id);
    const affected = branches.length - filtered.length;
    localStorage.setItem('ps_branches', JSON.stringify(filtered));
    this.addSqlLog(`DELETE FROM branches WHERE id='${id}';`, affected, "DELETE");
    return filtered;
  }

  // --- USERS ---
  public getUsers(): any[] {
    this.addSqlLog("SELECT * FROM users ORDER BY username ASC;", 0, "SELECT");
    const data = localStorage.getItem('ps_users');
    return data ? JSON.parse(data) : [];
  }

  public saveUser(user: any): any[] {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    let affected = 1;
    if (index >= 0) {
      users[index] = user;
      this.addSqlLog(`UPDATE users SET username='${user.username}', email='${user.email}', role='${user.role}' WHERE id='${user.id}';`, affected, "UPDATE");
    } else {
      users.push(user);
      this.addSqlLog(`INSERT INTO users VALUES ('${user.id}', '${user.username}', '${user.email}', '${user.role}', '${user.branchId || ""}', '${user.status}');`, affected, "INSERT");
    }
    localStorage.setItem('ps_users', JSON.stringify(users));
    return users;
  }

  public deleteUser(id: string): any[] {
    const users = this.getUsers();
    const filtered = users.filter(u => u.id !== id);
    const affected = users.length - filtered.length;
    localStorage.setItem('ps_users', JSON.stringify(filtered));
    this.addSqlLog(`DELETE FROM users WHERE id='${id}';`, affected, "DELETE");
    return filtered;
  }
}

export const db = new LocalDatabase();
