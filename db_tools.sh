#!/bin/bash

# Console Error Monitor - Quick Database Commands
# This file contains useful MySQL commands for managing your database

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

MYSQL_CMD="mysql -uroot -ppassword console_error_monitor"

echo -e "${BLUE}=========================================${NC}"
echo -e "${BLUE}Console Error Monitor - Database Tools${NC}"
echo -e "${BLUE}=========================================${NC}"
echo ""

# Function to show menu
show_menu() {
    echo -e "${YELLOW}Select an option:${NC}"
    echo "1. View all tables"
    echo "2. View all users"
    echo "3. View all scans"
    echo "4. View all monitored sites"
    echo "5. View recent errors"
    echo "6. Count records in all tables"
    echo "7. View database size"
    echo "8. Backup database"
    echo "9. Open MySQL console"
    echo "10. Reset database (WARNING: Deletes all data)"
    echo "0. Exit"
    echo ""
}

# Function to view all tables
view_tables() {
    echo -e "${GREEN}Tables in database:${NC}"
    echo "SHOW TABLES;" | $MYSQL_CMD
}

# Function to view all users
view_users() {
    echo -e "${GREEN}All users:${NC}"
    echo "SELECT id, name, email, emailVerified FROM User;" | $MYSQL_CMD
}

# Function to view all scans
view_scans() {
    echo -e "${GREEN}Recent scans:${NC}"
    echo "SELECT s.id, s.domain, s.status, s.createdAt, u.email as user_email FROM Scan s LEFT JOIN User u ON s.userId = u.id ORDER BY s.createdAt DESC LIMIT 10;" | $MYSQL_CMD
}

# Function to view monitored sites
view_monitored_sites() {
    echo -e "${GREEN}Monitored sites:${NC}"
    echo "SELECT ms.id, ms.url, ms.frequency, ms.lastScanAt, ms.nextScanAt, u.email as user_email FROM MonitoredSite ms JOIN User u ON ms.userId = u.id;" | $MYSQL_CMD
}

# Function to view recent errors
view_errors() {
    echo -e "${GREEN}Recent console errors:${NC}"
    echo "SELECT ce.type, ce.severity, ce.message, pr.url, ce.timestamp FROM ConsoleError ce JOIN PageResult pr ON ce.pageResultId = pr.id ORDER BY ce.timestamp DESC LIMIT 20;" | $MYSQL_CMD
}

# Function to count records
count_records() {
    echo -e "${GREEN}Record counts:${NC}"
    echo "SELECT 'Users' as Table_Name, COUNT(*) as Count FROM User
    UNION ALL SELECT 'Accounts', COUNT(*) FROM Account
    UNION ALL SELECT 'Sessions', COUNT(*) FROM Session
    UNION ALL SELECT 'Monitored Sites', COUNT(*) FROM MonitoredSite
    UNION ALL SELECT 'Scans', COUNT(*) FROM Scan
    UNION ALL SELECT 'Page Results', COUNT(*) FROM PageResult
    UNION ALL SELECT 'Console Errors', COUNT(*) FROM ConsoleError;" | $MYSQL_CMD
}

# Function to view database size
view_db_size() {
    echo -e "${GREEN}Database size:${NC}"
    echo "SELECT 
        table_name AS 'Table',
        ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Size (MB)'
    FROM information_schema.TABLES 
    WHERE table_schema = 'console_error_monitor'
    ORDER BY (data_length + index_length) DESC;" | $MYSQL_CMD
}

# Function to backup database
backup_db() {
    BACKUP_FILE="backup_$(date +%Y%m%d_%H%M%S).sql"
    echo -e "${GREEN}Creating backup: $BACKUP_FILE${NC}"
    mysqldump -uroot -ppassword console_error_monitor > "$BACKUP_FILE"
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Backup created successfully: $BACKUP_FILE${NC}"
    else
        echo -e "${RED}✗ Backup failed${NC}"
    fi
}

# Function to open MySQL console
open_console() {
    echo -e "${GREEN}Opening MySQL console...${NC}"
    echo -e "${YELLOW}Type 'exit' to return to this menu${NC}"
    $MYSQL_CMD
}

# Function to reset database
reset_db() {
    echo -e "${YELLOW}WARNING: This will delete ALL data!${NC}"
    read -p "Are you sure? Type 'yes' to confirm: " confirm
    if [ "$confirm" = "yes" ]; then
        echo -e "${GREEN}Resetting database...${NC}"
        ./setup_database.sh
    else
        echo -e "${YELLOW}Reset cancelled${NC}"
    fi
}

# Main loop
while true; do
    show_menu
    read -p "Enter your choice: " choice
    echo ""
    
    case $choice in
        1) view_tables ;;
        2) view_users ;;
        3) view_scans ;;
        4) view_monitored_sites ;;
        5) view_errors ;;
        6) count_records ;;
        7) view_db_size ;;
        8) backup_db ;;
        9) open_console ;;
        10) reset_db ;;
        0) echo -e "${GREEN}Goodbye!${NC}"; exit 0 ;;
        *) echo -e "${YELLOW}Invalid option. Please try again.${NC}" ;;
    esac
    
    echo ""
    read -p "Press Enter to continue..."
    clear
done
