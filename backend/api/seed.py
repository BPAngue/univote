from api.models import User, Faculty, Voter, Candidate, Auditor, Admin

def run():
    if User.objects.exists():
        print("Data already exists. Skipping seeding.")
        return
    
    # 1. ADMIN
    admin_user = User.objects.create_user(
        email="admin@test.com",
        password="admin123",
        first_name="System",
        last_name="Admin"
    )
    Admin.objects.create(user=admin_user)

    # 2. AUDITOR
    auditor_user = User.objects.create_user(
        email="auditor@test.com",
        password="auditor123",
        first_name="Audit",
        last_name="User"
    )
    Auditor.objects.create(user=auditor_user)

    # 3. FACULTY
    faculty_user  = User.objects.create_user(
        email="faculty@test.com",
        password="faculty123",
        first_name="Prof",
        last_name="Smith"
    )
    Faculty.objects.create(
        user=faculty_user,
        employee_id="EMP-001"
    )

    # 4. VOTER ONLY
    voter_only_user = User.objects.create_user(
        email="voter@test.com",
        password="1234",
        first_name="Maria",
        last_name="Santos"
    )

    Voter.objects.create(
        user=voter_only_user,
        student_number="2024-0002"
    )

    # 5. VOTER + CANDIDATE
    candidate_user = User.objects.create_user(
        email="candidate@test.com",
        password="1234",
        first_name="Juan",
        last_name="Dela Cruz"
    )

    voter = Voter.objects.create(
        user=candidate_user,
        student_number="2024-0001"
    )

    Candidate.objects.create(voter=voter)

    print("Seeding Complete")