from datetime import timedelta

from django.utils import timezone

from api.models import (
    Admin,
    Auditor,
    Candidate,
    Election,
    Faculty,
    User,
    Voter,
)

DEMO_DEGREE_PROGRAMS = [
    "BA Literature",
    "BS Accountancy",
    "BA Psychology",
    "BS Computer Science",
    "BS Biology",
    "BS Economics",
    "BS Management",
    "BA Media Arts",
    "BA Political Science",
    "BS Applied Mathematics",
]


def _create_candidate_user(
    *,
    email,
    password,
    first_name,
    last_name,
    student_number,
    election,
    position,
    alias="",
    party="",
    description="",
    year_level="",
    degree_program="",
):
    user = User.objects.create_user(
        email=email,
        password=password,
        first_name=first_name,
        last_name=last_name,
    )
    voter = Voter.objects.create(
        user=user,
        student_number=student_number,
        year_level=year_level,
        degree_program=degree_program,
    )
    return Candidate.objects.create(
        voter=voter,
        election=election,
        position=position,
        alias=alias,
        party=party,
        description=description or f"Demo candidate running for {position}.",
    )


def run():
    if User.objects.exists():
        print("Data already exists. Skipping seeding.")
        return

    now = timezone.now()

    # 1. ADMIN
    admin_user = User.objects.create_user(
        email="admin@test.com",
        password="admin123",
        first_name="System",
        last_name="Admin",
    )
    Admin.objects.create(user=admin_user)

    # 2. AUDITOR
    auditor_user = User.objects.create_user(
        email="auditor@test.com",
        password="auditor123",
        first_name="Audit",
        last_name="User",
    )
    Auditor.objects.create(user=auditor_user)

    # 3. FACULTY
    faculty_user = User.objects.create_user(
        email="faculty@test.com",
        password="faculty123",
        first_name="Prof",
        last_name="Smith",
    )
    Faculty.objects.create(user=faculty_user, employee_id="EMP-001")

    # 4. VOTER ONLY (use this account to open /voter-vote)
    voter_only_user = User.objects.create_user(
        email="voter@test.com",
        password="1234",
        first_name="Maria",
        last_name="Santos",
    )
    Voter.objects.create(
        user=voter_only_user,
        student_number="2024-0002",
        year_level="4",
        degree_program="BA Political Science",
    )

    # 5. Published election with voting OPEN now (ballot-session shows candidates)
    election = Election.objects.create(
        name="2026 Demo Student Council Elections",
        description="Seeded election for testing the voting page.",
        start_datetime=now - timedelta(days=1),
        end_datetime=now + timedelta(days=14),
        status=Election.Status.PUBLISHED,
        published_at=now - timedelta(days=1),
        created_by=admin_user,
    )

    # Chairperson (2)
    _create_candidate_user(
        email="candidate@test.com",
        password="1234",
        first_name="Juan",
        last_name="Dela Cruz",
        student_number="2024-0001",
        election=election,
        position=Candidate.Position.CHAIRPERSON,
        alias="JD",
        party="Progresibo",
        description="Focus on student welfare and transparent governance.",
        year_level="3",
        degree_program=DEMO_DEGREE_PROGRAMS[0],
    )
    _create_candidate_user(
        email="chair2@test.com",
        password="1234",
        first_name="Ana",
        last_name="Reyes",
        student_number="2024-0102",
        election=election,
        position=Candidate.Position.CHAIRPERSON,
        alias="Ana R.",
        party="Tindog",
        description="Campus connectivity and academic support initiatives.",
        year_level="2",
        degree_program=DEMO_DEGREE_PROGRAMS[1],
    )

    # Vice Chairperson (2)
    _create_candidate_user(
        email="vice1@test.com",
        password="1234",
        first_name="Luis",
        last_name="Garcia",
        student_number="2024-0201",
        election=election,
        position=Candidate.Position.VICE_CHAIRPERSON,
        alias="Luigi",
        party="Progresibo",
        year_level="4",
        degree_program=DEMO_DEGREE_PROGRAMS[2],
    )
    _create_candidate_user(
        email="vice2@test.com",
        password="1234",
        first_name="Patricia",
        last_name="Lim",
        student_number="2024-0202",
        election=election,
        position=Candidate.Position.VICE_CHAIRPERSON,
        alias="Pat",
        party="Tindog",
        year_level="1",
        degree_program=DEMO_DEGREE_PROGRAMS[3],
    )

    # Councilors (8 — lets you verify “at most 7” on the voting page)
    councilor_party = ("Progresibo", "Tindog", "Independent")
    for i in range(1, 9):
        party = councilor_party[i % 3]
        _create_candidate_user(
            email=f"councilor{i:02d}@test.com",
            password="1234",
            first_name=f"Councilor",
            last_name=f"Demo{i}",
            student_number=f"2024-03{i:02d}",
            election=election,
            position=Candidate.Position.COUNCILOR,
            alias=f"C{i}",
            party=party,
            description=f"Platform highlights for council seat {i}: outreach, org partnerships, and feedback loops.",
            year_level=str((i % 4) + 1),
            degree_program=DEMO_DEGREE_PROGRAMS[(i - 1) % len(DEMO_DEGREE_PROGRAMS)],
        )

    print("Seeding complete.")
    print(
        f'  Election: "{election.name}" (published, voting open until {election.end_datetime}).'
    )
    print(
        "  Log in as voter@test.com / 1234 and open /voter-vote to see candidates "
        "(2 chair, 2 vice chair, 8 councilors)."
    )
