import json
import os
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from backend.app.schemas.site import SiteDesignRequest
from backend.app.services.design_generator import (
    DesignConfigurationError,
    DesignProviderError,
    generate_design,
)


def valid_layout() -> dict:
    return {
        "rooms": [
            {"id": "living", "name": "Living", "kind": "living", "x": 0, "y": 0, "width": 6, "length": 4},
            {"id": "kitchen", "name": "Kitchen", "kind": "kitchen", "x": 6, "y": 0, "width": 4, "length": 4},
            {"id": "bedroom-1", "name": "Bedroom 1", "kind": "bedroom", "x": 0, "y": 4, "width": 5, "length": 4},
            {"id": "bathroom-1", "name": "Bath 1", "kind": "bathroom", "x": 5, "y": 4, "width": 2, "length": 4},
            {"id": "hall", "name": "Hall", "kind": "hall", "x": 7, "y": 4, "width": 3, "length": 4},
        ],
        "openings": [
            {"kind": "door", "wall": "south", "offset": 1, "width": 1, "room_id": None},
            {"kind": "window", "wall": "south", "offset": 4, "width": 1, "room_id": None},
            {"kind": "window", "wall": "east", "offset": 2, "width": 1, "room_id": None},
        ],
    }


def mock_client_for(layout: dict):
    completion = SimpleNamespace(
        choices=[
            SimpleNamespace(
                message=SimpleNamespace(content=json.dumps(layout)),
            )
        ]
    )
    client = SimpleNamespace(
        chat=SimpleNamespace(
            completions=SimpleNamespace(create=unittest.mock.Mock(return_value=completion))
        )
    )
    return client


class DesignGeneratorTests(unittest.TestCase):
    def setUp(self):
        self.payload = SiteDesignRequest(
            project_name="Test House",
            site_length=12.9,
            site_width=12.82,
            unit="m",
            building_type="residential",
            floors=2,
            bedrooms=1,
            bathrooms=1,
        )
        self.env = {
            "LLM_PROVIDER": "groq",
            "MODEL": "openai/gpt-oss-120b",
            "GROQ_BASE_URL": "https://api.groq.com/openai/v1",
            "GROQ_API_KEY": "test-key-not-real",
        }

    @patch.dict(os.environ, {}, clear=True)
    def test_requires_groq_key(self):
        with self.assertRaises(DesignConfigurationError):
            generate_design(self.payload)

    @patch("backend.app.services.design_generator.OpenAI")
    @patch.dict(os.environ, {}, clear=True)
    def test_model_layout_drives_returned_geometry(self, openai):
        os.environ.update(self.env)
        client = mock_client_for(valid_layout())
        openai.return_value = client

        result = generate_design(self.payload)

        self.assertEqual(result.floor_plan.width, 10.0)
        self.assertEqual(result.floor_plan.length, 8.0)
        self.assertEqual([room.id for room in result.floor_plan.rooms], [
            "living", "kitchen", "bedroom-1", "bathroom-1", "hall"
        ])
        self.assertEqual(result.floor_plan.openings[0].kind, "door")
        self.assertEqual(client.chat.completions.create.call_args.kwargs["model"], self.env["MODEL"])
        self.assertTrue(
            client.chat.completions.create.call_args.kwargs["response_format"]["json_schema"]["strict"]
        )

    @patch("backend.app.services.design_generator.OpenAI")
    @patch.dict(os.environ, {}, clear=True)
    def test_rejects_overlapping_model_rooms(self, openai):
        os.environ.update(self.env)
        invalid = valid_layout()
        invalid["rooms"][2]["x"] = 4
        openai.return_value = mock_client_for(invalid)

        with self.assertRaises(DesignProviderError):
            generate_design(self.payload)


if __name__ == "__main__":
    unittest.main()
