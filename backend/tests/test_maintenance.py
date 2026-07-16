def test_maintenance_ticketing(client):
    # 1. Register Landlord, Tenant, and Admin
    client.post(
        "/api/v1/auth/register",
        json={"email": "landlord5@rems.local", "password": "secretpass", "full_name": "L5", "role": "landlord"}
    )
    client.post(
        "/api/v1/auth/register",
        json={"email": "tenant6@rems.local", "password": "secretpass", "full_name": "T6", "role": "tenant"}
    )
    client.post(
        "/api/v1/auth/register",
        json={"email": "admin2@rems.local", "password": "secretpass", "full_name": "Admin", "role": "admin"}
    )
    
    # 2. Login Landlord, Tenant, and Admin
    l_login = client.post("/api/v1/auth/login", data={"username": "landlord5@rems.local", "password": "secretpass"})
    t_login = client.post("/api/v1/auth/login", data={"username": "tenant6@rems.local", "password": "secretpass"})
    a_login = client.post("/api/v1/auth/login", data={"username": "admin2@rems.local", "password": "secretpass"})
    
    l_token = l_login.json()["access_token"]
    t_token = t_login.json()["access_token"]
    a_token = a_login.json()["access_token"]
    
    # 3. Setup Property & Unit
    prop = client.post(
        "/api/v1/properties/",
        json={"name": "P5", "address": "Addr 5", "type": "residential"},
        headers={"Authorization": f"Bearer {l_token}"}
    ).json()
    
    unit = client.post(
        f"/api/v1/properties/{prop['id']}/units",
        json={"name": "Unit 5A", "rent_amount": 1400.0, "security_deposit": 1400.0},
        headers={"Authorization": f"Bearer {l_token}"}
    ).json()
    
    # 4. Tenant Files Maintenance Request
    ticket_resp = client.post(
        "/api/v1/maintenance/requests",
        json={
            "unit_id": unit["id"],
            "title": "Leaking kitchen sink faucet",
            "description": "Water is leaking under the cabinet. Requires urgent repair.",
            "priority": "high"
        },
        headers={"Authorization": f"Bearer {t_token}"}
    )
    assert ticket_resp.status_code == 201
    ticket = ticket_resp.json()
    assert ticket["title"] == "Leaking kitchen sink faucet"
    assert ticket["status"] == "pending"
    assert ticket["priority"] == "high"
    
    # 5. Admin Onboards Specialty Vendor
    vendor_resp = client.post(
        "/api/v1/maintenance/vendors",
        json={
            "name": "Super Plumbers Ltd",
            "specialty": "plumbing",
            "phone": "+1999888777",
            "email": "info@superplumbers.local"
        },
        headers={"Authorization": f"Bearer {a_token}"}
    )
    assert vendor_resp.status_code == 201
    vendor = vendor_resp.json()
    assert vendor["name"] == "Super Plumbers Ltd"
    
    # 6. Landlord Dispatches Vendor to Ticket
    assign_resp = client.post(
        f"/api/v1/maintenance/requests/{ticket['id']}/assign",
        params={"vendor_id": vendor["id"]},
        headers={"Authorization": f"Bearer {l_token}"}
    )
    assert assign_resp.status_code == 200
    assigned_ticket = assign_resp.json()
    assert assigned_ticket["status"] == "assigned"
    assert assigned_ticket["vendor_id"] == vendor["id"]
    
    # 7. Check Maintenance Tickets List
    list_resp = client.get(
        "/api/v1/maintenance/requests",
        headers={"Authorization": f"Bearer {t_token}"}
    )
    assert list_resp.status_code == 200
    tickets = list_resp.json()
    assert len(tickets) == 1
    assert tickets[0]["id"] == ticket["id"]
