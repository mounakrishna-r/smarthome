#!/usr/bin/env python3

import socket
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
import json

def scan_host(ip, port=8080):
    """Try to connect to a host on a specific port"""
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(1)
        result = sock.connect_ex((ip, port))
        sock.close()
        return result == 0
    except:
        return False

def scan_network(network_prefix="192.168.1", ports=[8080, 80, 443, 5000, 3000]):
    """Scan network for open ports"""
    print(f"🔍 Scanning network {network_prefix}.0/24 for Wipro lights...\n")
    
    devices = []
    
    # Scan IPs from 2 to 254
    with ThreadPoolExecutor(max_workers=50) as executor:
        futures = {}
        
        for i in range(2, 255):
            ip = f"{network_prefix}.{i}"
            for port in ports:
                future = executor.submit(scan_host, ip, port)
                futures[future] = (ip, port)
        
        for future in as_completed(futures):
            ip, port = futures[future]
            try:
                if future.result():
                    print(f"✓ Found open port: {ip}:{port}")
                    devices.append({"ip": ip, "port": port})
            except:
                pass
    
    if devices:
        print(f"\n📊 Found {len(devices)} device(s) with open ports\n")
        print("Add to .env file:")
        for device in devices[:1]:  # Show first one
            print(f"LIGHT_IP={device['ip']}")
            print(f"LIGHT_PORT={device['port']}")
    else:
        print("❌ No devices found on standard ports")
        print("\nTry these alternatives:")
        print("1. Open Wipro app on iPhone")
        print("2. Turn light on/off while running: sudo tcpdump -i en0 -n 'tcp port 8080'")
        print("3. Check your router admin panel for connected devices")
    
    return devices

if __name__ == "__main__":
    scan_network()
