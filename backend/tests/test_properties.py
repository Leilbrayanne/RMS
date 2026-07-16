def test_create_and_list_properties(client):
    # 1. Register & Login as Landlord
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "landlord2@rems.local",
            "password": "landlordsecret",
            "full_name": "Lando Owner",
            "role": "landlord"
        }
    )
    login_resp = client.post(
        "/api/v1/auth/login",
        data={
            "username": "landlord2@rems.local",
            "password": "landlordsecret"
        }
    )
    token = login_resp.json()["access_token"]
    
    # 2. Create Property
    prop_resp = client.post(
        "/api/v1/properties/",
        json={
            "name": "Sunset Heights",
            "description": "Premium luxury apartments",
            "address": "123 Sunset Blvd, Los Angeles",
            "type": "residential"
        },
        headers={"Authorization": f"Bearer {token}"}
    )
    assert prop_resp.status_code == 201
    prop_data = prop_resp.json()
    assert prop_data["name"] == "Sunset Heights"
    assert "id" in prop_data
    
    # 3. Create Unit
    unit_resp = client.post(
        f"/api/v1/properties/{prop_data['id']}/units",
        json={
            "name": "Apartment 4B",
            "description": "2 Bedroom high floor unit",
            "rent_amount": 2500.00,
            "security_deposit": 2500.00
        },
        headers={"Authorization": f"Bearer {token}"}
    )
    assert unit_resp.status_code == 201
    unit_data = unit_resp.json()
    assert unit_data["name"] == "Apartment 4B"
    assert unit_data["rent_amount"] == 2500.0
    
    # 4. List Properties
    list_resp = client.get("/api/v1/properties/")
    assert list_resp.status_code == 200
    props = list_resp.json()
    assert len(props) >= 1
    assert any(p["id"] == prop_data["id"] for p in props)

def test_tenant_cannot_create_property(client):
    # 1. Register & Login as Tenant
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "tenant3@rems.local",
            "password": "tenantsecret",
            "full_name": "Jack Tenant",
            "role": "tenant"
        }
    )
    login_resp = client.post(
        "/api/v1/auth/login",
        data={
            "username": "tenant3@rems.local",
            "password": "tenantsecret"
        }
    )
    token = login_resp.json()["access_token"]
    
    # 2. Try to create property
    prop_resp = client.post(
        "/api/v1/properties/",
        json={
            "name": "Tenant Haven",
            "address": "456 Main St",
            "type": "residential"
        },
        headers={"Authorization": f"Bearer {token}"}
    )
    assert prop_resp.status_code == 403
    assert prop_resp.json()["detail"] == "You do not have permission to perform this action"
