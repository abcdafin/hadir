-- Prevent duplicate daily attendance records for one employee.
CREATE UNIQUE INDEX `Attendance_employeeId_date_key` ON `Attendance`(`employeeId`, `date`);
