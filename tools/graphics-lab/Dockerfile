FROM golang:1-bookworm AS go
RUN go install github.com/fogleman/primitive@0373c216458be1c4b40655b796a3aefedf8b7d23

FROM python:3.12-slim-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends curl libglib2.0-0 libgl1 libexpat1 ffmpeg fonts-dejavu-core chromium && rm -rf /var/lib/apt/lists/*
COPY --from=go /go/bin/primitive /usr/local/bin/primitive
RUN curl -fsSL -o /tmp/h.tgz https://github.com/evestera/svg-halftone/releases/download/v0.3.0/svg-halftone-v0.3.0-x86_64-unknown-linux-musl.tar.gz \
 && echo "5b4df4389685d80796127b8385b4c2d1ac2ba6bcbbb3913c8883ac5521ca698f  /tmp/h.tgz" | sha256sum -c - \
 && mkdir /tmp/h && tar xzf /tmp/h.tgz -C /tmp/h && find /tmp/h -name svg-halftone -type f -exec install -m755 {} /usr/local/bin/ \; && rm -rf /tmp/h*
COPY server/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt
# MapToPoster pins its own versions, so it gets its own Python environment. The sample posters are left out.
RUN mkdir /maps && curl -fsSL https://codeload.github.com/originalankur/maptoposter/tar.gz/6d03069f34558494ccc7fc2a7de87df7a7543fd5 | tar xz -C /maps --strip-components=1 --exclude='*/posters/*' --exclude='*.gif' \
 && mkdir -p /maps/posters /maps/cache && python -m venv /mapsenv && /mapsenv/bin/pip install --no-cache-dir -r /maps/requirements.txt
RUN useradd -m lab && chown -R lab /maps
USER lab
# The AI connection opens the studio in a hidden browser at this same port.
ENV PORT=8080 CHROME_NO_SANDBOX=1
ENV MAPTOPOSTER_DIR=/maps MAP_PYTHON=/mapsenv/bin/python MPLCONFIGDIR=/tmp/mpl REMBG_MODEL=u2net U2NET_HOME=/home/lab/u2net
# Cloud Run servers differ from the build machine, so compile for a generic processor or the cache is thrown away and the first cut out takes over a minute.
ENV NUMBA_CACHE_DIR=/home/lab/numba NUMBA_CPU_NAME=generic NUMBA_CPU_FEATURES=
RUN python -c "from rembg import new_session; new_session('u2net'); new_session('isnet-general-use')"
COPY --chown=lab server /app/server
COPY --chown=lab web /app/web
COPY --chown=lab cli /app/cli
COPY --chown=lab community /app/community
WORKDIR /app/server
RUN python smoke.py && python converttest.py && python findtest.py && python memetest.py && python gatetest.py && python membertest.py && python guidetest.py && python agenttest.py && python paytest.py && python markettest.py && { [ ! -f librarytest.py ] || python librarytest.py; }
CMD exec uvicorn app:app --host 0.0.0.0 --port ${PORT:-8080}
