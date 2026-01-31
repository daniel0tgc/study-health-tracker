{
  "targets": [
    {
      "target_name": "presage_wrapper",
      "sources": [
        "presage-wrapper.cpp"
      ],
      "include_dirs": [
        "<!@(node -p \"require('node-addon-api').include\")",
        "/usr/local/include",
        "/opt/homebrew/include",
        "/usr/include"
      ],
      "libraries": [
        "-lsmartspectra",
        "-lphysiology"
      ],
      "library_dirs": [
        "/usr/local/lib",
        "/opt/homebrew/lib",
        "/usr/lib"
      ],
      "cflags_cc": [
        "-std=c++17",
        "-fexceptions",
        "-Wall"
      ],
      "defines": [
        "NAPI_DISABLE_CPP_EXCEPTIONS"
      ],
      "conditions": [
        ["OS=='mac'", {
          "xcode_settings": {
            "GCC_ENABLE_CPP_EXCEPTIONS": "YES",
            "CLANG_CXX_LIBRARY": "libc++",
            "MACOSX_DEPLOYMENT_TARGET": "10.15",
            "OTHER_CPLUSPLUSFLAGS": [
              "-std=c++17",
              "-fexceptions"
            ]
          }
        }],
        ["OS=='linux'", {
          "cflags_cc": [
            "-std=c++17",
            "-fexceptions",
            "-Wall",
            "-pthread"
          ]
        }]
      ]
    }
  ]
}
