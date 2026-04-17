#!/usr/bin/env python3
"""
Apple Wallet Pass Generator
Generates .pkpass files for Apple Wallet (Poster Event Ticket format)
"""

import argparse
import json
import base64
import hashlib
import os
import sys
from datetime import datetime
from pathlib import Path

def generate_pass_json(serial_number: str, name: str, destination: str, trip_id: str) -> dict:
    """Generate the pass.json structure for a Poster Event Ticket"""
    
    return {
        "formatVersion": 1,
        "passTypeIdentifier": "pass.com.travelapp",
        "serialNumber": serial_number,
        "teamIdentifier": os.environ.get("APNS_TEAM_ID", "TEAM_ID"),
        "organizationName": "Travel Wallet",
        "description": f"Trip to {destination}",
        "logoText": "Travel Wallet",
        "foregroundColor": "rgb(255, 255, 255)",
        "backgroundColor": "rgb(0, 122, 255)",
        "labelColor": "rgb(255, 255, 255)",
        "eventTicket": {
            "headerFields": {
                "destination": {
                    "label": "Destination",
                    "value": destination
                }
            },
            "primaryFields": {
                "name": {
                    "label": "Traveler",
                    "value": name
                }
            },
            "secondaryFields": {
                "tripId": {
                    "label": "Trip ID",
                    "value": trip_id[:8].upper()
                }
            },
            "auxiliaryFields": {
                "date": {
                    "label": "Date",
                    "value": datetime.now().strftime("%Y-%m-%d")
                }
            }
        },
        "barcode": {
            "format": "PKBarcodeFormatQR",
            "message": f"TRAVEL:{serial_number}",
            "messageEncoding": "iso-8859-1"
        },
        "barcodes": [
            {
                "format": "PKBarcodeFormatQR",
                "message": f"TRAVEL:{serial_number}",
                "messageEncoding": "iso-8859-1"
            }
        ]
    }


def generate_manifest(pass_json: dict, icon_path: str = None) -> dict:
    """Generate manifest of files in the pass bundle"""
    manifest = {
        "pass.json": hashlib.sha1(json.dumps(pass_json, sort_keys=True).encode()).hexdigest()
    }
    if icon_path and Path(icon_path).exists():
        with open(icon_path, 'rb') as f:
            manifest["icon.png"] = hashlib.sha1(f.read()).hexdigest()
    return manifest


def create_pkpass_bundle(pass_json: dict, output_path: str) -> bytes:
    """
    Create a .pkpass bundle
    
    In production, this would:
    1. Create proper signed .pkpass with WWDR intermediate certificate
    2. Include all required assets (icons, logos)
    3. Properly package as zip archive
    
    For this implementation, we return the pass.json as base64
    since actual signing requires Apple certificates.
    """
    pass_data = json.dumps(pass_json, indent=2)
    return base64.b64encode(pass_data.encode())


def main():
    parser = argparse.ArgumentParser(description='Generate Apple Wallet Pass')
    parser.add_argument('--serial', required=True, help='Serial number for the pass')
    parser.add_argument('--name', required=True, help='Passenger name')
    parser.add_argument('--destination', required=True, help='Trip destination')
    parser.add_argument('--trip-id', required=True, help='Trip ID')
    parser.add_argument('--output', default='/tmp/pass.pkpass', help='Output file path')
    
    args = parser.parse_args()
    
    pass_json = generate_pass_json(args.serial, args.name, args.destination, args.trip_id)
    manifest = generate_manifest(pass_json)
    
    print(f"Generated pass for {args.name}")
    print(f"Serial: {args.serial}")
    print(f"Destination: {args.destination}")
    print(f"Trip ID: {args.trip_id}")
    print(f"Manifest: {json.dumps(manifest, indent=2)}")
    
    pass_bundle = create_pkpass_bundle(pass_json, args.output)
    
    sys.stdout.buffer.write(pass_bundle)
    sys.stdout.buffer.flush()


if __name__ == '__main__':
    main()