from django.core.management.base import BaseCommand

from api.seed import run


class Command(BaseCommand):
    help = (
        "Load UniVote demo elections, voters, ballots, and audit metrics. "
        "Use --reset to wipe existing @test.com demo data first."
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Delete all demo users/elections (@test.com) then re-seed.",
        )

    def handle(self, *args, **options):
        run(reset=options["reset"])
        if options["reset"]:
            self.stdout.write(self.style.SUCCESS("Demo dataset rebuilt."))
        else:
            self.stdout.write(self.style.SUCCESS("Done."))
